import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "./index";
import { progressAttempt, progressBookmark, progressMisc, progressSettings, progressTryout } from "./schema";
import { MAX_TRYOUT_HISTORY, settingsSchema, tryoutResultSchema, type Attempt } from "@/lib/progress/model";
import { mergeMisc, miscSchema, type Misc, type PushPayload, type ServerSnapshot } from "@/lib/progress/sync-model";

const SETTINGS_ID = "settings";
const MISC_ID = "misc";
const emptyMisc = (): Misc => ({ topicsRead: {}, activeDays: [], diagnostics: {} });

/** Snapshot progres akun dari database. Baris yang rusak dilewati, bukan menggagalkan semuanya. */
export async function loadProgress(userId: string): Promise<ServerSnapshot> {
  const [attemptRows, tryoutRows, bookmarkRows, settingsRows, miscRows] = await Promise.all([
    db.select().from(progressAttempt).where(eq(progressAttempt.userId, userId)).orderBy(progressAttempt.at),
    db
      .select()
      .from(progressTryout)
      .where(eq(progressTryout.userId, userId))
      .orderBy(desc(progressTryout.finishedAt))
      .limit(MAX_TRYOUT_HISTORY),
    db
      .select({ id: progressBookmark.id })
      .from(progressBookmark)
      .where(and(eq(progressBookmark.userId, userId), eq(progressBookmark.deleted, false)))
      .orderBy(progressBookmark.updatedAt),
    db.select().from(progressSettings).where(eq(progressSettings.userId, userId)).limit(1),
    db.select().from(progressMisc).where(eq(progressMisc.userId, userId)).limit(1),
  ]);

  const attempts: Record<string, Attempt[]> = {};
  for (const r of attemptRows) {
    (attempts[r.questionId] ??= []).push({
      id: r.id,
      at: r.at.toISOString(),
      mode: r.mode as Attempt["mode"],
      answered: r.answered,
      correct: r.correct,
      partsCorrect: r.partsCorrect,
      partsTotal: r.partsTotal,
      ...(r.timeMs !== null ? { timeMs: r.timeMs } : {}),
    });
  }
  const tryouts = tryoutRows
    .map((r) => tryoutResultSchema.safeParse(r.data))
    .filter((p) => p.success)
    .map((p) => p.data)
    .reverse();
  const settings = settingsRows[0] ? settingsSchema.safeParse(settingsRows[0].data) : null;
  const misc = miscRows[0] ? miscSchema.safeParse(miscRows[0].data) : null;
  return {
    attempts,
    tryouts,
    bookmarks: bookmarkRows.map((b) => b.id),
    settings: settings?.success ? settings.data : null,
    misc: misc?.success ? misc.data : emptyMisc(),
  };
}

/** Simpan kiriman klien. Upsert per baris (userId, id), jadi kiriman ulang tidak membuat duplikat. */
export async function savePush(userId: string, push: PushPayload): Promise<void> {
  const now = new Date();
  await db.transaction(async (tx) => {
    if (push.attempts.length) {
      await tx
        .insert(progressAttempt)
        .values(
          push.attempts.map((a) => ({
            userId,
            id: a.id,
            questionId: a.questionId,
            at: new Date(a.at),
            mode: a.mode,
            answered: a.answered,
            correct: a.correct,
            partsCorrect: a.partsCorrect,
            partsTotal: a.partsTotal,
            timeMs: a.timeMs === undefined ? null : Math.round(a.timeMs),
            updatedAt: now,
          })),
        )
        .onConflictDoNothing();
    }
    if (push.tryouts.length) {
      await tx
        .insert(progressTryout)
        .values(
          push.tryouts.map((t) => ({
            userId,
            id: t.runId,
            paket: t.paket,
            finishedAt: new Date(t.finishedAt),
            data: t,
            updatedAt: now,
          })),
        )
        .onConflictDoNothing();
    }
    for (const b of push.bookmarks) {
      // Perubahan bookmark: versi dengan updatedAt terbaru menang.
      await tx
        .insert(progressBookmark)
        .values({ userId, id: b.id, deleted: b.deleted, updatedAt: new Date(b.updatedAt) })
        .onConflictDoUpdate({
          target: [progressBookmark.userId, progressBookmark.id],
          set: { deleted: b.deleted, updatedAt: new Date(b.updatedAt) },
          setWhere: sql`${progressBookmark.updatedAt} < ${new Date(b.updatedAt)}`,
        });
    }
    if (push.settings) {
      const updatedAt = new Date(push.settings.updatedAt);
      await tx
        .insert(progressSettings)
        .values({ userId, id: SETTINGS_ID, data: push.settings, updatedAt })
        .onConflictDoUpdate({
          target: [progressSettings.userId, progressSettings.id],
          set: { data: push.settings, updatedAt },
          setWhere: sql`${progressSettings.updatedAt} < ${updatedAt}`,
        });
    }
    if (push.misc) {
      // Kunci baris supaya dua kiriman bersamaan tidak saling menimpa.
      const rows = await tx
        .select()
        .from(progressMisc)
        .where(and(eq(progressMisc.userId, userId), eq(progressMisc.id, MISC_ID)))
        .for("update");
      const current = rows[0] ? miscSchema.safeParse(rows[0].data) : null;
      const data = mergeMisc(current?.success ? current.data : emptyMisc(), push.misc);
      await tx
        .insert(progressMisc)
        .values({ userId, id: MISC_ID, data, updatedAt: now })
        .onConflictDoUpdate({ target: [progressMisc.userId, progressMisc.id], set: { data, updatedAt: now } });
    }
  });
}

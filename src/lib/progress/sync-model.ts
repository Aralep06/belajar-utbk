/**
 * Sinkronisasi progres akun (fungsi murni, dipakai klien dan server; dites di tests/sync.test.ts).
 *
 * Alur: klien menarik snapshot server (GET /api/progres), menggabungkannya dengan progres lokal (`applyServer`),
 * lalu mengirim apa saja yang belum ada di server (`computePush`, POST /api/progres) dalam potongan kecil.
 * `SyncState` = apa yang diketahui klien sudah ada di server; selisih progres lokal terhadapnya = perubahan tertunda.
 */
import { z } from "zod";
import {
  attemptSchema,
  diagnosticResultSchema,
  settingsSchema,
  tryoutResultSchema,
  mergeProgress,
  EPOCH,
  type Attempt,
  type Progress,
  type TryoutResult,
} from "./model";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const questionId = z.string().regex(/^[a-z0-9-]{1,120}$/);
const topicKey = z.string().regex(/^[a-z0-9-]{1,40}\/[a-z0-9-]{1,80}$/);

/** Batas per permintaan supaya payload tetap kecil (klien memotong pengiriman sesuai batas ini). */
export const SYNC_LIMITS = {
  attempts: 500,
  tryouts: 5,
  bookmarks: 500,
  topics: 500,
  activeDays: 2000,
  /** ukuran body maksimal dalam byte */
  bodyBytes: 1_000_000,
} as const;

export const pushPayloadSchema = z
  .object({
    attempts: z.array(attemptSchema.extend({ questionId })).max(SYNC_LIMITS.attempts).default([]),
    tryouts: z.array(tryoutResultSchema).max(SYNC_LIMITS.tryouts).default([]),
    bookmarks: z
      .array(z.object({ id: questionId, deleted: z.boolean(), updatedAt: z.string() }).strict())
      .max(SYNC_LIMITS.bookmarks)
      .default([]),
    settings: settingsSchema.optional(),
    misc: z
      .object({
        topicsRead: z.record(topicKey, isoDate),
        topicsUnread: z.array(topicKey).max(SYNC_LIMITS.topics),
        activeDays: z.array(isoDate).max(SYNC_LIMITS.activeDays),
        diagnostics: z.record(z.string().regex(/^[a-z0-9-]{1,40}$/), diagnosticResultSchema),
      })
      .strict()
      .optional(),
  })
  .strict();
export type PushPayload = z.infer<typeof pushPayloadSchema>;

export const miscSchema = z.object({
  topicsRead: z.record(z.string(), isoDate),
  activeDays: z.array(isoDate),
  diagnostics: z.record(z.string(), diagnosticResultSchema),
});
export type Misc = z.infer<typeof miscSchema>;

export const serverSnapshotSchema = z.object({
  attempts: z.record(z.string(), z.array(attemptSchema)),
  tryouts: z.array(tryoutResultSchema),
  bookmarks: z.array(z.string()),
  settings: settingsSchema.nullable(),
  misc: miscSchema,
});
export type ServerSnapshot = z.infer<typeof serverSnapshotSchema>;

export type SyncState = {
  attemptIds: string[];
  tryoutIds: string[];
  bookmarks: string[];
  settingsUpdatedAt: string;
  topicsRead: Record<string, string>;
  activeDays: string[];
  diagnosticsAt: Record<string, string>;
};

export function emptySyncState(): SyncState {
  return {
    attemptIds: [],
    tryoutIds: [],
    bookmarks: [],
    settingsUpdatedAt: EPOCH,
    topicsRead: {},
    activeDays: [],
    diagnosticsAt: {},
  };
}

export function stateFromSnapshot(s: ServerSnapshot): SyncState {
  return {
    attemptIds: Object.values(s.attempts).flatMap((list) => list.map((a) => a.id)),
    tryoutIds: s.tryouts.map((t) => t.runId),
    bookmarks: [...s.bookmarks],
    settingsUpdatedAt: s.settings?.updatedAt ?? EPOCH,
    topicsRead: { ...s.misc.topicsRead },
    activeDays: [...s.misc.activeDays],
    diagnosticsAt: Object.fromEntries(Object.entries(s.misc.diagnostics).map(([k, d]) => [k, d.at])),
  };
}

/**
 * Gabungkan snapshot server ke progres lokal. Perubahan lokal yang belum terkirim (selisih terhadap `prev`)
 * dipertahankan: bookmark/topik yang baru ditambah atau dilepas di perangkat ini tidak ditimpa server.
 * Mengembalikan progres baru dan SyncState baru (= isi server).
 */
export function applyServer(local: Progress, server: ServerSnapshot, prev: SyncState): { progress: Progress; state: SyncState } {
  const serverAsProgress: Progress = {
    version: local.version,
    settings: server.settings ?? { ...local.settings, updatedAt: EPOCH },
    attempts: server.attempts,
    topicsRead: server.misc.topicsRead,
    bookmarks: server.bookmarks,
    activeDays: server.misc.activeDays,
    tryouts: server.tryouts,
    diagnostics: server.misc.diagnostics,
  };
  const merged = mergeProgress(local, serverAsProgress);

  const prevBookmarks = new Set(prev.bookmarks);
  const localBookmarks = new Set(local.bookmarks);
  const addedLocally = local.bookmarks.filter((b) => !prevBookmarks.has(b));
  const removedLocally = new Set(prev.bookmarks.filter((b) => !localBookmarks.has(b)));
  const bookmarks = [...new Set([...server.bookmarks, ...addedLocally])].filter((b) => !removedLocally.has(b));

  const topicsRead: Record<string, string> = { ...server.misc.topicsRead };
  for (const [k, v] of Object.entries(local.topicsRead)) if (!(k in prev.topicsRead)) topicsRead[k] = v;
  for (const k of Object.keys(prev.topicsRead)) if (!(k in local.topicsRead)) delete topicsRead[k];

  return { progress: { ...merged, bookmarks, topicsRead }, state: stateFromSnapshot(server) };
}

/**
 * Perubahan lokal yang belum ada di server, dipotong sesuai SYNC_LIMITS.
 * `null` kalau tidak ada yang perlu dikirim. Kirim berulang sampai null (perbarui state dengan `afterPush`).
 */
export function computePush(p: Progress, state: SyncState, now: Date): PushPayload | null {
  const knownAttempts = new Set(state.attemptIds);
  const attempts: PushPayload["attempts"] = [];
  outer: for (const [qid, list] of Object.entries(p.attempts)) {
    for (const a of list) {
      if (knownAttempts.has(a.id)) continue;
      attempts.push({ ...a, questionId: qid });
      if (attempts.length >= SYNC_LIMITS.attempts) break outer;
    }
  }
  const knownTryouts = new Set(state.tryoutIds);
  const tryouts = p.tryouts.filter((t) => !knownTryouts.has(t.runId)).slice(0, SYNC_LIMITS.tryouts);

  const at = now.toISOString();
  const synced = new Set(state.bookmarks);
  const current = new Set(p.bookmarks);
  const bookmarks = [
    ...p.bookmarks.filter((b) => !synced.has(b)).map((id) => ({ id, deleted: false, updatedAt: at })),
    ...state.bookmarks.filter((b) => !current.has(b)).map((id) => ({ id, deleted: true, updatedAt: at })),
  ].slice(0, SYNC_LIMITS.bookmarks);

  const settings = p.settings.updatedAt > state.settingsUpdatedAt ? p.settings : undefined;

  const topicsRead = Object.fromEntries(Object.entries(p.topicsRead).filter(([k, v]) => state.topicsRead[k] !== v));
  const topicsUnread = Object.keys(state.topicsRead).filter((k) => !(k in p.topicsRead));
  const knownDays = new Set(state.activeDays);
  const activeDays = p.activeDays.filter((d) => !knownDays.has(d));
  const diagnostics = Object.fromEntries(
    Object.entries(p.diagnostics).filter(([k, d]) => !state.diagnosticsAt[k] || d.at > state.diagnosticsAt[k]),
  );
  const hasMisc =
    Object.keys(topicsRead).length + topicsUnread.length + activeDays.length + Object.keys(diagnostics).length > 0;

  if (!attempts.length && !tryouts.length && !bookmarks.length && !settings && !hasMisc) return null;
  return {
    attempts,
    tryouts,
    bookmarks,
    ...(settings ? { settings } : {}),
    ...(hasMisc
      ? {
          misc: {
            topicsRead: Object.fromEntries(Object.entries(topicsRead).slice(0, SYNC_LIMITS.topics)),
            topicsUnread: topicsUnread.slice(0, SYNC_LIMITS.topics),
            activeDays: activeDays.slice(0, SYNC_LIMITS.activeDays),
            diagnostics,
          },
        }
      : {}),
  };
}

/** SyncState setelah payload berhasil diterima server. */
export function afterPush(state: SyncState, push: PushPayload): SyncState {
  const bookmarks = new Set(state.bookmarks);
  for (const b of push.bookmarks) {
    if (b.deleted) bookmarks.delete(b.id);
    else bookmarks.add(b.id);
  }
  const topicsRead = { ...state.topicsRead, ...(push.misc?.topicsRead ?? {}) };
  for (const k of push.misc?.topicsUnread ?? []) delete topicsRead[k];
  const diagnosticsAt = { ...state.diagnosticsAt };
  for (const [k, d] of Object.entries(push.misc?.diagnostics ?? {})) diagnosticsAt[k] = d.at;
  return {
    attemptIds: [...state.attemptIds, ...push.attempts.map((a) => a.id)],
    tryoutIds: [...state.tryoutIds, ...push.tryouts.map((t) => t.runId)],
    bookmarks: [...bookmarks],
    settingsUpdatedAt: push.settings?.updatedAt ?? state.settingsUpdatedAt,
    topicsRead,
    activeDays: [...new Set([...state.activeDays, ...(push.misc?.activeDays ?? [])])],
    diagnosticsAt,
  };
}

/** Gabungkan isi misc server dengan kiriman klien (dipakai API). */
export function mergeMisc(current: Misc, push: NonNullable<PushPayload["misc"]>): Misc {
  const topicsRead = { ...current.topicsRead, ...push.topicsRead };
  for (const k of push.topicsUnread) delete topicsRead[k];
  const diagnostics = { ...current.diagnostics };
  for (const [k, d] of Object.entries(push.diagnostics)) if (!diagnostics[k] || d.at > diagnostics[k].at) diagnostics[k] = d;
  return {
    topicsRead,
    activeDays: [...new Set([...current.activeDays, ...push.activeDays])].sort(),
    diagnostics,
  };
}

export type { Attempt, TryoutResult };

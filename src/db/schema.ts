import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

/**
 * Skema database. Tabel Better Auth (user, session, account, verification, rate_limit) ada di
 * auth-schema.ts, hasil `npm run auth:generate`; jangan diubah manual.
 *
 * Tabel progres: setiap baris punya userId, id dari klien, dan updatedAt. Kunci utama (userId, id),
 * jadi sinkronisasi cukup upsert per baris tanpa duplikat.
 */
export * from "./auth-schema";

const userId = () =>
  text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });
const updatedAt = () => timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull();

/** Satu jawaban soal. id = UUID buatan klien. */
export const progressAttempt = pgTable(
  "progress_attempt",
  {
    userId: userId(),
    id: text("id").notNull(),
    questionId: text("question_id").notNull(),
    at: timestamp("at", { withTimezone: true, mode: "date" }).notNull(),
    mode: text("mode").notNull(),
    answered: boolean("answered").notNull(),
    correct: boolean("correct").notNull(),
    partsCorrect: integer("parts_correct").notNull(),
    partsTotal: integer("parts_total").notNull(),
    timeMs: integer("time_ms"),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] }), index("progress_attempt_user_idx").on(t.userId)],
);

/** Hasil tryout lengkap. id = runId sesi tryout; data = TryoutResult. */
export const progressTryout = pgTable(
  "progress_tryout",
  {
    userId: userId(),
    id: text("id").notNull(),
    paket: text("paket").notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true, mode: "date" }).notNull(),
    data: jsonb("data").notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] }), index("progress_tryout_user_idx").on(t.userId)],
);

/** Bookmark. id = ID soal; deleted menandai bookmark yang dilepas supaya ikut tersinkron. */
export const progressBookmark = pgTable(
  "progress_bookmark",
  {
    userId: userId(),
    id: text("id").notNull(),
    deleted: boolean("deleted").notNull().default(false),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] }), index("progress_bookmark_user_idx").on(t.userId)],
);

/** Pengaturan. Satu baris per pengguna (id = "settings"); versi dengan updatedAt terbaru menang. */
export const progressSettings = pgTable(
  "progress_settings",
  {
    userId: userId(),
    id: text("id").notNull(),
    data: jsonb("data").notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

/** Data lain (topik dibaca, hari aktif, diagnostik). Satu baris per pengguna (id = "misc"). */
export const progressMisc = pgTable(
  "progress_misc",
  {
    userId: userId(),
    id: text("id").notNull(),
    data: jsonb("data").notNull(),
    updatedAt: updatedAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

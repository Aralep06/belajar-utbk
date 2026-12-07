/**
 * Model progres belajar: fungsi murni tanpa akses browser, supaya mudah dites.
 * Penyimpanan ke localStorage ada di `store.ts`.
 */
import { z } from "zod";
import { DEFAULT_FOCUS_SUBTESTS, SUBTEST_IDS } from "@/config/subtests";
import { DEFAULT_UTBK_DATE } from "@/config/site";
import type { GradeResult } from "@/lib/grading";

export const PROGRESS_VERSION = 1;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD");

export const ATTEMPT_MODES = ["topik", "subtes", "tryout", "diagnostik", "ulang"] as const;
export type AttemptMode = (typeof ATTEMPT_MODES)[number];

export const attemptSchema = z.object({
  at: z.string(),
  mode: z.enum(ATTEMPT_MODES),
  answered: z.boolean(),
  correct: z.boolean(),
  partsCorrect: z.number().int().min(0),
  partsTotal: z.number().int().min(0),
  timeMs: z.number().min(0).optional(),
});
export type Attempt = z.infer<typeof attemptSchema>;

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const settingsSchema = z.object({
  /** null = belum diisi, pakai perkiraan */
  utbkDate: isoDate.nullable(),
  focus: z.array(z.enum(SUBTEST_IDS)),
  targetPtn: z.string().max(120),
  targetProdi: z.string().max(120),
  targetScore: z.number().min(0).max(1000).nullable(),
  theme: z.enum(THEMES),
});
export type Settings = z.infer<typeof settingsSchema>;

export const progressSchema = z.object({
  version: z.literal(PROGRESS_VERSION),
  settings: settingsSchema,
  /** riwayat jawaban per ID soal, terlama dulu */
  attempts: z.record(z.string(), z.array(attemptSchema)),
  /** "subtes/topik" -> tanggal ditandai sudah dibaca */
  topicsRead: z.record(z.string(), isoDate),
  bookmarks: z.array(z.string()),
  /** hari-hari (tanggal lokal) ketika pengguna belajar */
  activeDays: z.array(isoDate),
  /** riwayat tryout, diisi di Fase 4 */
  tryouts: z.array(z.unknown()),
});
export type Progress = z.infer<typeof progressSchema>;

export function defaultProgress(): Progress {
  return {
    version: PROGRESS_VERSION,
    settings: {
      utbkDate: null,
      focus: [...DEFAULT_FOCUS_SUBTESTS],
      targetPtn: "",
      targetProdi: "",
      targetScore: null,
      theme: "system",
    },
    attempts: {},
    topicsRead: {},
    bookmarks: [],
    activeDays: [],
    tryouts: [],
  };
}

/** Tanggal lokal dalam format YYYY-MM-DD. */
export function localDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function withActiveDay(p: Progress, now: Date): string[] {
  const today = localDate(now);
  return p.activeDays.includes(today) ? p.activeDays : [...p.activeDays, today].sort();
}

export function recordAttempt(
  p: Progress,
  questionId: string,
  result: GradeResult,
  mode: AttemptMode,
  now: Date,
  timeMs?: number,
): Progress {
  const attempt: Attempt = {
    at: now.toISOString(),
    mode,
    answered: result.answered,
    correct: result.correct,
    partsCorrect: result.partsCorrect,
    partsTotal: result.partsTotal,
    ...(timeMs !== undefined ? { timeMs } : {}),
  };
  return {
    ...p,
    attempts: { ...p.attempts, [questionId]: [...(p.attempts[questionId] ?? []), attempt] },
    activeDays: withActiveDay(p, now),
  };
}

export const topicKey = (subtest: string, topic: string) => `${subtest}/${topic}`;

export function setTopicRead(p: Progress, subtest: string, topic: string, read: boolean, now: Date): Progress {
  const key = topicKey(subtest, topic);
  const topicsRead = { ...p.topicsRead };
  if (read) topicsRead[key] = localDate(now);
  else delete topicsRead[key];
  return { ...p, topicsRead, activeDays: read ? withActiveDay(p, now) : p.activeDays };
}

export function toggleBookmark(p: Progress, questionId: string): Progress {
  const has = p.bookmarks.includes(questionId);
  return {
    ...p,
    bookmarks: has ? p.bookmarks.filter((x) => x !== questionId) : [...p.bookmarks, questionId],
  };
}

export function updateSettings(p: Progress, patch: Partial<Settings>): Progress {
  return { ...p, settings: { ...p.settings, ...patch } };
}

function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days));
}

/**
 * Streak harian: jumlah hari berturut-turut sampai hari ini. Kalau hari ini belum
 * belajar, streak kemarin masih dihitung (belum putus).
 */
export function computeStreak(activeDays: string[], now: Date): number {
  const set = new Set(activeDays);
  let day = localDate(now);
  if (!set.has(day)) day = addDays(day, -1);
  let n = 0;
  while (set.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function effectiveUtbkDate(s: Settings): { date: string; isEstimate: boolean } {
  return s.utbkDate ? { date: s.utbkDate, isEstimate: false } : { date: DEFAULT_UTBK_DATE, isEstimate: true };
}

/** Selisih hari kalender dari hari ini (lokal) ke tanggal target. */
export function daysUntil(date: string, now: Date): number {
  const [y, m, d] = date.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

export type ImportResult = { ok: true; progress: Progress } | { ok: false; error: string };

export function exportProgress(p: Progress): string {
  return JSON.stringify(p, null, 2);
}

/** Baca cadangan JSON. Data yang rusak ditolak utuh supaya progres lama tidak tertimpa sebagian. */
export function importProgress(json: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { ok: false, error: "File bukan JSON yang valid." };
  }
  const parsed = progressSchema.safeParse(data);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      error: `Format cadangan tidak dikenali (${first.path.join(".") || "root"}: ${first.message}).`,
    };
  }
  return { ok: true, progress: parsed.data };
}

/** Isi data tersimpan yang mungkin kurang lengkap dengan nilai bawaan. */
export function normalizeStored(data: unknown): Progress {
  const base = defaultProgress();
  if (!data || typeof data !== "object") return base;
  const merged = {
    ...base,
    ...(data as object),
    settings: { ...base.settings, ...((data as { settings?: object }).settings ?? {}) },
  };
  const parsed = progressSchema.safeParse(merged);
  return parsed.success ? parsed.data : base;
}

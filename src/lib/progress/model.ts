/**
 * Model progres belajar: fungsi murni tanpa akses browser, supaya mudah dites.
 * Penyimpanan ke localStorage ada di `store.ts`.
 */
import { z } from "zod";
import { DEFAULT_FOCUS_SUBTESTS, SUBTEST_IDS } from "@/config/subtests";
import { DEFAULT_UTBK_DATE } from "@/config/site";
import type { GradeResult } from "@/lib/grading";

/**
 * Versi 2 (2026-12-15): setiap attempt punya `id` unik dan pengaturan punya `updatedAt`, supaya progres dari
 * dua sumber (perangkat tamu, akun, server) bisa digabung tanpa duplikat. Data versi 1 dimigrasikan otomatis.
 */
export const PROGRESS_VERSION = 2;

/** ID acak (UUID v4). Memakai crypto.getRandomValues kalau randomUUID tidak ada (halaman non-HTTPS). */
export function newId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Waktu "tidak pernah diubah" untuk pengaturan bawaan: versi mana pun yang pernah diubah akan menang. */
export const EPOCH = "1970-01-01T00:00:00.000Z";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD");

export const ATTEMPT_MODES = ["topik", "subtes", "tryout", "diagnostik", "ulang"] as const;
export type AttemptMode = (typeof ATTEMPT_MODES)[number];

export const attemptSchema = z.object({
  /** ID unik attempt (UUID buatan klien; data lama memakai ID turunan yang stabil) */
  id: z.string().min(1).max(200),
  at: z.string(),
  mode: z.enum(ATTEMPT_MODES),
  answered: z.boolean(),
  correct: z.boolean(),
  partsCorrect: z.number().int().min(0),
  partsTotal: z.number().int().min(0),
  timeMs: z.number().min(0).optional(),
});
export type Attempt = z.infer<typeof attemptSchema>;

export const responseSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("mcq"), value: z.string().nullable() }),
  z.object({ type: z.literal("multi"), value: z.array(z.string()) }),
  z.object({ type: z.literal("true-false"), value: z.array(z.boolean().nullable()) }),
  z.object({ type: z.literal("short"), value: z.string() }),
]);

export const outcomeSchema = z.object({
  id: z.string(),
  subtest: z.string(),
  topic: z.string(),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  answered: z.boolean(),
  correct: z.boolean(),
  partsCorrect: z.number().int().min(0),
  partsTotal: z.number().int().min(0),
  timeMs: z.number().min(0),
});

/** Hasil satu kali tryout, cukup untuk menampilkan ulang halaman hasil dan pembahasan. */
export const tryoutResultSchema = z.object({
  runId: z.string(),
  paket: z.string(),
  startedAt: z.string(),
  finishedAt: z.string(),
  outcomes: z.array(outcomeSchema),
  responses: z.record(z.string(), responseSchema),
  doubtful: z.array(z.string()),
});
export type TryoutResult = z.infer<typeof tryoutResultSchema>;

/** Hasil diagnostik terakhir per subtes: slug topik yang lemah dan yang sudah benar. */
export const diagnosticResultSchema = z.object({
  at: z.string(),
  weak: z.array(z.string()),
  strong: z.array(z.string()),
});
export type DiagnosticResult = z.infer<typeof diagnosticResultSchema>;

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const settingsSchema = z.object({
  /** null = belum diisi, pakai perkiraan */
  utbkDate: isoDate.nullable(),
  /** subtes yang sudah tidak ada (mis. "lbi" sebelum format 2027) dibuang, bukan membuat pengaturan gagal dibaca */
  focus: z.preprocess(
    (v) => (Array.isArray(v) ? v.filter((x) => (SUBTEST_IDS as readonly unknown[]).includes(x)) : v),
    z.array(z.enum(SUBTEST_IDS)),
  ),
  targetPtn: z.string().max(120),
  targetProdi: z.string().max(120),
  targetScore: z.number().min(0).max(1000).nullable(),
  theme: z.enum(THEMES),
  /** kapan pengaturan terakhir diubah (ISO); dipakai untuk memilih versi terbaru saat digabung */
  updatedAt: z.string(),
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
  /** riwayat tryout, terlama dulu */
  tryouts: z.array(tryoutResultSchema),
  /** hasil diagnostik terakhir per subtes */
  diagnostics: z.record(z.string(), diagnosticResultSchema),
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
      updatedAt: EPOCH,
    },
    attempts: {},
    topicsRead: {},
    bookmarks: [],
    activeDays: [],
    tryouts: [],
    diagnostics: {},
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
    id: newId(),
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

/** Jumlah maksimal riwayat tryout yang disimpan, supaya localStorage tidak penuh. */
export const MAX_TRYOUT_HISTORY = 20;

export function addTryoutResult(p: Progress, result: TryoutResult): Progress {
  const others = p.tryouts.filter((t) => t.runId !== result.runId);
  return { ...p, tryouts: [...others, result].slice(-MAX_TRYOUT_HISTORY) };
}

export function setDiagnostic(p: Progress, subtest: string, result: DiagnosticResult): Progress {
  return { ...p, diagnostics: { ...p.diagnostics, [subtest]: result } };
}

export function updateSettings(p: Progress, patch: Partial<Omit<Settings, "updatedAt">>, now = new Date()): Progress {
  return { ...p, settings: { ...p.settings, ...patch, updatedAt: now.toISOString() } };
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
  const parsed = progressSchema.safeParse(migrateV1(data));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      error: `Format cadangan tidak dikenali (${first.path.join(".") || "root"}: ${first.message}).`,
    };
  }
  return { ok: true, progress: parsed.data };
}

/** ID stabil untuk attempt data lama, supaya migrasi berulang tidak membuat duplikat saat digabung. */
export function legacyAttemptId(questionId: string, at: string, index: number): string {
  return `v1:${questionId}:${at}:${index}`;
}

/**
 * Migrasi data versi 1 ke versi 2: beri ID pada attempt dan `updatedAt` pada pengaturan.
 * Data yang bukan versi 1 dikembalikan apa adanya.
 */
export function migrateV1(data: unknown): unknown {
  if (!data || typeof data !== "object") return data;
  const d = data as Record<string, unknown>;
  if (d.version !== 1) return data;
  const attempts: Record<string, unknown> = {};
  if (d.attempts && typeof d.attempts === "object") {
    for (const [qid, list] of Object.entries(d.attempts as Record<string, unknown>)) {
      attempts[qid] = Array.isArray(list)
        ? list.map((a, i) =>
            a && typeof a === "object" && !("id" in a)
              ? { id: legacyAttemptId(qid, String((a as { at?: unknown }).at ?? ""), i), ...a }
              : a,
          )
        : list;
    }
  }
  const settings = d.settings && typeof d.settings === "object" ? (d.settings as Record<string, unknown>) : undefined;
  const defaults = defaultProgress().settings as Record<string, unknown>;
  const touched =
    settings &&
    Object.entries(settings).some(([k, v]) => k !== "updatedAt" && JSON.stringify(v) !== JSON.stringify(defaults[k]));
  return {
    ...d,
    version: PROGRESS_VERSION,
    ...(d.attempts && typeof d.attempts === "object" ? { attempts } : {}),
    // Pengaturan lama dianggap diubah "sekarang" agar tidak kalah oleh pengaturan bawaan saat digabung.
    ...(settings
      ? {
          settings: {
            ...settings,
            updatedAt:
              typeof settings.updatedAt === "string" ? settings.updatedAt : touched ? new Date().toISOString() : EPOCH,
          },
        }
      : {}),
  };
}

/** Isi data tersimpan yang mungkin kurang lengkap dengan nilai bawaan (termasuk migrasi versi 1). */
export function normalizeStored(input: unknown): Progress {
  const base = defaultProgress();
  const data = migrateV1(input);
  if (!data || typeof data !== "object") return base;
  const raw = data as { settings?: object; tryouts?: unknown; diagnostics?: unknown };
  const merged = {
    ...base,
    ...(data as object),
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    // entri riwayat yang rusak dibuang satu per satu, bukan membuang seluruh progres
    tryouts: Array.isArray(raw.tryouts) ? raw.tryouts.filter((t) => tryoutResultSchema.safeParse(t).success) : [],
    diagnostics:
      raw.diagnostics && typeof raw.diagnostics === "object"
        ? Object.fromEntries(
            Object.entries(raw.diagnostics).filter(([, v]) => diagnosticResultSchema.safeParse(v).success),
          )
        : {},
  };
  const parsed = progressSchema.safeParse(merged);
  return parsed.success ? parsed.data : base;
}

/** true kalau progres berisi sesuatu yang layak disimpan (bukan hanya nilai bawaan). */
export function hasProgress(p: Progress): boolean {
  return (
    Object.values(p.attempts).some((list) => list.length > 0) ||
    Object.keys(p.topicsRead).length > 0 ||
    p.bookmarks.length > 0 ||
    p.tryouts.length > 0 ||
    Object.keys(p.diagnostics).length > 0 ||
    p.settings.updatedAt !== EPOCH
  );
}

/**
 * Gabungkan dua progres tanpa duplikat (dipakai saat progres tamu digabung ke akun, dan saat sinkronisasi):
 * - attempt digabung per ID (urut waktu), tryout per runId (urut selesai, maksimal riwayat tetap berlaku);
 * - bookmark, topik dibaca, dan hari aktif digabung (union);
 * - diagnostik per subtes dan pengaturan: versi yang lebih baru menang (seri: `base`).
 */
export function mergeProgress(base: Progress, incoming: Progress): Progress {
  const attempts: Record<string, Attempt[]> = {};
  for (const qid of new Set([...Object.keys(base.attempts), ...Object.keys(incoming.attempts)])) {
    const byId = new Map<string, Attempt>();
    for (const a of [...(base.attempts[qid] ?? []), ...(incoming.attempts[qid] ?? [])]) if (!byId.has(a.id)) byId.set(a.id, a);
    attempts[qid] = [...byId.values()].sort((a, b) => a.at.localeCompare(b.at));
  }
  const tryoutsById = new Map<string, TryoutResult>();
  for (const t of [...base.tryouts, ...incoming.tryouts]) if (!tryoutsById.has(t.runId)) tryoutsById.set(t.runId, t);
  const tryouts = [...tryoutsById.values()]
    .sort((a, b) => a.finishedAt.localeCompare(b.finishedAt))
    .slice(-MAX_TRYOUT_HISTORY);
  const topicsRead = { ...incoming.topicsRead, ...base.topicsRead };
  const diagnostics = { ...base.diagnostics };
  for (const [sub, d] of Object.entries(incoming.diagnostics)) {
    if (!diagnostics[sub] || d.at > diagnostics[sub].at) diagnostics[sub] = d;
  }
  return {
    version: PROGRESS_VERSION,
    settings: incoming.settings.updatedAt > base.settings.updatedAt ? incoming.settings : base.settings,
    attempts,
    topicsRead,
    bookmarks: [...new Set([...base.bookmarks, ...incoming.bookmarks])],
    activeDays: [...new Set([...base.activeDays, ...incoming.activeDays])].sort(),
    tryouts,
    diagnostics,
  };
}

/** Ringkasan isi progres (untuk ditampilkan di dialog gabung dan sebagai sidik sederhana). */
export function progressSummary(p: Progress) {
  return {
    attempts: Object.values(p.attempts).reduce((n, list) => n + list.length, 0),
    tryouts: p.tryouts.length,
    bookmarks: p.bookmarks.length,
    topicsRead: Object.keys(p.topicsRead).length,
  };
}

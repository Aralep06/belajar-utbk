/**
 * Mesin sesi ujian (latihan subtes, diagnostik, tryout): fungsi murni tanpa akses browser.
 * Sesi terdiri atas beberapa bagian berurutan. Tiap bagian punya timer sendiri (atau tanpa
 * batas waktu), dan bagian yang sudah ditutup tidak bisa dibuka lagi.
 */
import type { Response } from "@/lib/grading";

export const EXAM_KINDS = ["subtes", "tryout", "diagnostik"] as const;
export type ExamKind = (typeof EXAM_KINDS)[number];

export interface ExamPart {
  id: string;
  title: string;
  subtest: string;
  /** null = tanpa batas waktu */
  durationMs: number | null;
  questionIds: string[];
}

export interface ExamState {
  kind: ExamKind;
  parts: ExamPart[];
  partIndex: number;
  /** nomor soal aktif di dalam bagian (mulai 0) */
  questionIndex: number;
  responses: Record<string, Response>;
  doubtful: string[];
  /** waktu yang dihabiskan di tiap soal (ms) */
  timeMs: Record<string, number>;
  /** waktu mulai tiap bagian (epoch ms); null kalau belum dimulai */
  partStartedAt: (number | null)[];
  /** sejak kapan soal aktif sedang dilihat; null saat sesi selesai */
  activeSince: number | null;
  startedAt: number;
  finishedAt: number | null;
}

export function startExam(kind: ExamKind, parts: ExamPart[], now: number): ExamState {
  if (parts.length === 0 || parts.some((p) => p.questionIds.length === 0))
    throw new Error("Sesi ujian butuh minimal satu bagian, dan tiap bagian minimal satu soal.");
  return {
    kind,
    parts,
    partIndex: 0,
    questionIndex: 0,
    responses: {},
    doubtful: [],
    timeMs: {},
    partStartedAt: parts.map((_, i) => (i === 0 ? now : null)),
    activeSince: now,
    startedAt: now,
    finishedAt: null,
  };
}

export const currentPart = (s: ExamState): ExamPart => s.parts[s.partIndex];
export const currentQuestionId = (s: ExamState): string => currentPart(s).questionIds[s.questionIndex];
export const isFinished = (s: ExamState): boolean => s.finishedAt !== null;

/** Sisa waktu bagian aktif (ms, tidak negatif); null kalau bagian tanpa batas waktu. */
export function remainingMs(s: ExamState, now: number): number | null {
  const part = currentPart(s);
  const start = s.partStartedAt[s.partIndex];
  if (part.durationMs === null || start === null) return part.durationMs;
  // dibatasi ke durasi bagian supaya jam yang sedikit tertinggal tidak menampilkan waktu lebih
  return Math.min(part.durationMs, Math.max(0, part.durationMs - (now - start)));
}

/** Tambahkan waktu sejak `activeSince` ke soal aktif. */
function settle(s: ExamState, now: number): ExamState {
  if (s.activeSince === null) return s;
  const id = currentQuestionId(s);
  const spent = Math.max(0, now - s.activeSince);
  return { ...s, timeMs: { ...s.timeMs, [id]: (s.timeMs[id] ?? 0) + spent }, activeSince: now };
}

export function goTo(s: ExamState, questionIndex: number, now: number): ExamState {
  if (isFinished(s)) return s;
  const n = currentPart(s).questionIds.length;
  const target = Math.min(n - 1, Math.max(0, questionIndex));
  if (target === s.questionIndex) return s;
  return { ...settle(s, now), questionIndex: target };
}

function inCurrentPart(s: ExamState, id: string): boolean {
  return currentPart(s).questionIds.includes(id);
}

export function answer(s: ExamState, id: string, response: Response): ExamState {
  if (isFinished(s) || !inCurrentPart(s, id)) return s;
  return { ...s, responses: { ...s.responses, [id]: response } };
}

export function toggleDoubt(s: ExamState, id: string): ExamState {
  if (isFinished(s) || !inCurrentPart(s, id)) return s;
  const has = s.doubtful.includes(id);
  return { ...s, doubtful: has ? s.doubtful.filter((x) => x !== id) : [...s.doubtful, id] };
}

/** Tutup bagian aktif lalu pindah ke bagian berikutnya, atau selesaikan sesi kalau ini bagian terakhir. */
export function closePart(s: ExamState, now: number): ExamState {
  if (isFinished(s)) return s;
  const settled = settle(s, now);
  const next = s.partIndex + 1;
  if (next >= s.parts.length) return { ...settled, activeSince: null, finishedAt: now };
  const partStartedAt = [...settled.partStartedAt];
  partStartedAt[next] = now;
  return { ...settled, partIndex: next, questionIndex: 0, partStartedAt, activeSince: now };
}

/** Selesaikan seluruh sesi sekarang (misalnya pengguna berhenti di tengah). */
export function finishExam(s: ExamState, now: number): ExamState {
  if (isFinished(s)) return s;
  return { ...settle(s, now), activeSince: null, finishedAt: now };
}

/**
 * Panggil berkala. Kalau waktu bagian aktif habis, bagian ditutup tepat pada batas waktunya.
 * Bisa menutup beberapa bagian sekaligus kalau halaman lama tertutup (misalnya laptop tidur).
 */
export function tick(s: ExamState, now: number): ExamState {
  let state = s;
  while (!isFinished(state)) {
    const part = currentPart(state);
    const start = state.partStartedAt[state.partIndex];
    if (part.durationMs === null || start === null) break;
    const end = start + part.durationMs;
    if (now < end) break;
    state = closePart({ ...state, activeSince: Math.min(state.activeSince ?? end, end) }, end);
  }
  return state;
}

/**
 * Setelah halaman dimuat ulang: waktu ketika halaman tertutup tidak dihitung sebagai waktu
 * mengerjakan soal, tetapi timer bagian tetap berjalan seperti ujian sungguhan.
 */
export function resume(s: ExamState, now: number): ExamState {
  const t = tick(s, now);
  return isFinished(t) ? t : { ...t, activeSince: now };
}

export interface PartCounts {
  total: number;
  answered: number;
  doubtful: number;
  blank: number;
}

export function partCounts(s: ExamState, part: ExamPart, isAnswered: (id: string) => boolean): PartCounts {
  const answered = part.questionIds.filter(isAnswered).length;
  return {
    total: part.questionIds.length,
    answered,
    doubtful: part.questionIds.filter((id) => s.doubtful.includes(id)).length,
    blank: part.questionIds.length - answered,
  };
}

/** Format sisa waktu: m:ss atau j:mm:ss. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

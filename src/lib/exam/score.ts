/** Penilaian hasil sesi ujian: per soal, per subtes, dan per topik. */
import { gradeQuestion, type Response } from "@/lib/grading";
import type { Question } from "@/lib/schema";

export interface QuestionOutcome {
  id: string;
  subtest: string;
  topic: string;
  difficulty: 1 | 2 | 3;
  answered: boolean;
  correct: boolean;
  partsCorrect: number;
  partsTotal: number;
  timeMs: number;
}

export interface Summary {
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  /** persentase benar, 0..100 */
  percent: number;
  /**
   * Estimasi berbobot kesulitan, 0..100: soal mudah bernilai 1, sedang 2, sulit 3.
   * Ini estimasi sederhana, bukan skor IRT resmi UTBK.
   */
  weighted: number;
  timeMs: number;
}

export const ESTIMATE_LABEL = "Estimasi, bukan skor IRT resmi UTBK";

export function gradeExam(
  questions: Question[],
  responses: Record<string, Response | undefined>,
  timeMs: Record<string, number | undefined>,
): QuestionOutcome[] {
  return questions.map((q) => {
    const r = gradeQuestion(q, responses[q.id]);
    return {
      id: q.id,
      subtest: q.subtest,
      topic: q.topic,
      difficulty: q.difficulty,
      answered: r.answered,
      correct: r.correct,
      partsCorrect: r.partsCorrect,
      partsTotal: r.partsTotal,
      timeMs: Math.round(timeMs[q.id] ?? 0),
    };
  });
}

const round1 = (x: number) => Math.round(x * 10) / 10;

export function summarize(outcomes: QuestionOutcome[]): Summary {
  const total = outcomes.length;
  const correct = outcomes.filter((o) => o.correct).length;
  const blank = outcomes.filter((o) => !o.answered).length;
  const weightAll = outcomes.reduce((n, o) => n + o.difficulty, 0);
  const weightOk = outcomes.reduce((n, o) => n + (o.correct ? o.difficulty : 0), 0);
  return {
    total,
    correct,
    wrong: total - correct - blank,
    blank,
    percent: total ? round1((100 * correct) / total) : 0,
    weighted: weightAll ? round1((100 * weightOk) / weightAll) : 0,
    timeMs: outcomes.reduce((n, o) => n + o.timeMs, 0),
  };
}

/** Kelompokkan hasil, urutan kelompok mengikuti urutan kemunculan pertama. */
export function summarizeBy(
  outcomes: QuestionOutcome[],
  key: (o: QuestionOutcome) => string,
): { key: string; summary: Summary }[] {
  const groups = new Map<string, QuestionOutcome[]>();
  for (const o of outcomes) {
    const k = key(o);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(o);
  }
  return [...groups].map(([k, list]) => ({ key: k, summary: summarize(list) }));
}

/** Format durasi singkat untuk waktu per soal: "45 dtk" atau "2 mnt 05 dtk". */
export function formatDuration(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} dtk`;
  return `${Math.floor(s / 60)} mnt ${String(s % 60).padStart(2, "0")} dtk`;
}

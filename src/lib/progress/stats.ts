import type { Attempt, Progress } from "@/lib/progress/model";
import { topicKey } from "@/lib/progress/model";

/** Ringkasan soal yang cukup untuk menghitung progres di klien. */
export interface QuestionRef {
  id: string;
  subtest: string;
  topic: string;
}

export interface TopicStats {
  total: number;
  /** soal yang pernah dijawab */
  attempted: number;
  /** soal yang pernah dijawab benar setidaknya sekali */
  mastered: number;
  /** akurasi dari jawaban terakhir tiap soal yang pernah dijawab (0..1), null kalau belum ada */
  accuracy: number | null;
  read: boolean;
  /** 0..100: materi dibaca dihitung satu bagian, tiap soal yang dikuasai satu bagian */
  percent: number;
}

const last = (a: Attempt[] | undefined) => (a && a.length ? a[a.length - 1] : undefined);

export function topicStats(p: Progress, subtest: string, topic: string, questions: QuestionRef[]): TopicStats {
  const qs = questions.filter((q) => q.subtest === subtest && q.topic === topic);
  let attempted = 0;
  let mastered = 0;
  let lastCorrect = 0;
  for (const q of qs) {
    const a = p.attempts[q.id]?.filter((x) => x.answered);
    if (!a?.length) continue;
    attempted++;
    if (a.some((x) => x.correct)) mastered++;
    if (last(a)!.correct) lastCorrect++;
  }
  const read = Boolean(p.topicsRead[topicKey(subtest, topic)]);
  return {
    total: qs.length,
    attempted,
    mastered,
    accuracy: attempted ? lastCorrect / attempted : null,
    read,
    percent: Math.round((100 * ((read ? 1 : 0) + mastered)) / (1 + qs.length)),
  };
}

export interface SubtestStats {
  topics: number;
  topicsRead: number;
  total: number;
  mastered: number;
  attempted: number;
  percent: number;
}

export function subtestStats(
  p: Progress,
  subtest: string,
  topicSlugs: string[],
  questions: QuestionRef[],
): SubtestStats {
  const all = topicSlugs.map((t) => topicStats(p, subtest, t, questions));
  const sum = (f: (s: TopicStats) => number) => all.reduce((n, s) => n + f(s), 0);
  const parts = topicSlugs.length + sum((s) => s.total);
  return {
    topics: topicSlugs.length,
    topicsRead: sum((s) => (s.read ? 1 : 0)),
    total: sum((s) => s.total),
    mastered: sum((s) => s.mastered),
    attempted: sum((s) => s.attempted),
    percent: parts ? Math.round((100 * (sum((s) => (s.read ? 1 : 0)) + sum((s) => s.mastered))) / parts) : 0,
  };
}

/** Topik dengan akurasi terendah di antara topik yang sudah dicoba minimal `minAttempted` soal. */
export function weakestTopics(
  p: Progress,
  topics: { subtest: string; slug: string }[],
  questions: QuestionRef[],
  limit = 3,
  minAttempted = 3,
): { subtest: string; slug: string; stats: TopicStats }[] {
  return topics
    .map((t) => ({ ...t, stats: topicStats(p, t.subtest, t.slug, questions) }))
    .filter((t) => t.stats.attempted >= minAttempted && t.stats.accuracy !== null && t.stats.accuracy < 1)
    .sort((a, b) => a.stats.accuracy! - b.stats.accuracy! || b.stats.attempted - a.stats.attempted)
    .slice(0, limit);
}

/**
 * Soal untuk bank kesalahan, urut dari kesalahan terbaru.
 * `stillWrong`: hanya soal yang jawaban terakhirnya masih salah.
 */
export function mistakeIds(p: Progress, stillWrong: boolean): string[] {
  const rows: { id: string; at: string }[] = [];
  for (const [id, list] of Object.entries(p.attempts)) {
    const answered = list.filter((a) => a.answered);
    const wrong = answered.filter((a) => !a.correct);
    if (!wrong.length) continue;
    if (stillWrong && last(answered)!.correct) continue;
    rows.push({ id, at: last(wrong)!.at });
  }
  return rows.sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id)).map((r) => r.id);
}

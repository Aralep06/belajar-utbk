/** Menyusun soal untuk latihan subtes, diagnostik, dan bagian-bagian tryout. */
import { getSubtest, secondsPerQuestion, type SubtestId, type TopicDef } from "@/config/subtests";
import type { Question, Tryout } from "@/lib/schema";
import type { ExamPart } from "@/lib/exam/session";

/** Pembangkit acak dengan benih (mulberry32), supaya penyusunan soal bisa dites. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Urutan tampil: sub-bagian (PU) sesuai konfigurasi, lalu urutan topik, soal berstimulus sama berdekatan. */
export function orderForExam(subtest: SubtestId, questions: Question[]): Question[] {
  const def = getSubtest(subtest);
  const sectionRank = new Map((def.sections ?? []).map((s, i) => [s.id, i]));
  const topicRank = new Map(def.topics.map((t, i) => [t.slug, i]));
  const sectionOf = (q: Question) => sectionRank.get(def.topics.find((t) => t.slug === q.topic)?.section ?? "") ?? 0;
  const firstIndex = new Map<string, number>();
  questions.forEach((q, i) => {
    const k = q.stimulusId ?? q.id;
    if (!firstIndex.has(k)) firstIndex.set(k, i);
  });
  return [...questions].sort(
    (a, b) =>
      sectionOf(a) - sectionOf(b) ||
      (topicRank.get(a.topic) ?? 0) - (topicRank.get(b.topic) ?? 0) ||
      firstIndex.get(a.stimulusId ?? a.id)! - firstIndex.get(b.stimulusId ?? b.id)!,
  );
}

/**
 * Soal latihan subtes: diambil bergiliran dari tiap topik (untuk PU: tiap sub-bagian sama banyak)
 * supaya campurannya merata. Soal yang belum pernah dijawab didahulukan.
 */
export function pickPractice(
  subtest: SubtestId,
  pool: Question[],
  count: number,
  rand: () => number,
  seen: ReadonlySet<string> = new Set(),
): Question[] {
  const def = getSubtest(subtest);
  const byTopic = new Map<string, Question[]>();
  for (const t of def.topics) {
    const qs = pool.filter((q) => q.topic === t.slug);
    if (!qs.length) continue;
    const fresh = shuffle(qs.filter((q) => !seen.has(q.id)), rand);
    const old = shuffle(qs.filter((q) => seen.has(q.id)), rand);
    byTopic.set(t.slug, [...fresh, ...old]);
  }
  // kelompok putaran: sub-bagian untuk PU, satu kelompok untuk subtes lain
  const groups = def.sections?.length
    ? def.sections.map((s) => def.topics.filter((t) => t.section === s.id && byTopic.has(t.slug)))
    : [def.topics.filter((t) => byTopic.has(t.slug))];
  const quota = groups.map((_, i) => Math.floor(count / groups.length) + (i < count % groups.length ? 1 : 0));
  const picked: Question[] = [];
  groups.forEach((topics, gi) => {
    const order = shuffle(topics, rand);
    let taken = 0;
    while (taken < quota[gi] && order.some((t) => byTopic.get(t.slug)!.length)) {
      for (const t of order) {
        if (taken >= quota[gi]) break;
        const q = byTopic.get(t.slug)!.shift();
        if (q) {
          picked.push(q);
          taken++;
        }
      }
    }
  });
  return orderForExam(subtest, picked.slice(0, count));
}

/** Durasi latihan subtes sesuai rasio waktu asli (dibulatkan ke detik). */
export function practiceDurationMs(subtest: SubtestId, count: number): number {
  return Math.round(count * secondsPerQuestion(getSubtest(subtest))) * 1000;
}

export const DIAGNOSTIC_SIZE = 10;

/**
 * Tes diagnostik: satu soal dari tiap topik terpilih. Topik dipilih bergiliran antar-kelompok
 * (sub-bagian untuk PU, fundamental/materi untuk subtes lain) supaya cakupannya luas.
 * Soal sedang didahulukan karena paling informatif.
 */
export function pickDiagnostic(subtest: SubtestId, pool: Question[], rand: () => number, size = DIAGNOSTIC_SIZE): Question[] {
  const def = getSubtest(subtest);
  const available = def.topics.filter((t) => pool.some((q) => q.topic === t.slug));
  const groupKey = (t: TopicDef) => (def.sections?.length ? (t.section ?? "") : t.kind);
  const groups = new Map<string, TopicDef[]>();
  for (const t of available) {
    const k = groupKey(t);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(t);
  }
  const queues = [...groups.values()].map((ts) => shuffle(ts, rand));
  const topics: TopicDef[] = [];
  while (topics.length < size && queues.some((q) => q.length)) {
    for (const q of queues) {
      const t = q.shift();
      if (t && topics.length < size) topics.push(t);
    }
  }
  const picked: Question[] = [];
  const used = new Set<string>();
  for (const t of topics) {
    const qs = pool.filter((q) => q.topic === t.slug);
    const medium = qs.filter((q) => q.difficulty === 2);
    const q = shuffle(medium.length ? medium : qs, rand)[0];
    picked.push(q);
    used.add(q.id);
  }
  // subtes dengan topik kurang dari `size`: tambah soal dari topik yang sudah ada
  const rest = shuffle(pool.filter((q) => !used.has(q.id)), rand);
  while (picked.length < size && rest.length) picked.push(rest.shift()!);
  return orderForExam(subtest, picked);
}

/**
 * Topik yang direkomendasikan dari hasil diagnostik: topik yang soalnya salah atau kosong,
 * fundamental lebih dulu karena menjadi prasyarat, lalu sesuai urutan di konfigurasi.
 */
export function diagnosticRecommendation(
  subtest: SubtestId,
  outcomes: { topic: string; correct: boolean }[],
): { weak: string[]; strong: string[] } {
  const def = getSubtest(subtest);
  const status = new Map<string, boolean>();
  for (const o of outcomes) status.set(o.topic, (status.get(o.topic) ?? true) && o.correct);
  const ordered = [
    ...def.topics.filter((t) => t.kind === "fundamental"),
    ...def.topics.filter((t) => t.kind === "materi"),
  ].map((t) => t.slug);
  return {
    weak: ordered.filter((s) => status.get(s) === false),
    strong: ordered.filter((s) => status.get(s) === true),
  };
}

/**
 * Bagian-bagian tryout sesuai konfigurasi: satu bagian per subtes, kecuali subtes yang punya
 * sub-bagian (PU) yang dipecah sesuai sub-bagiannya, masing-masing dengan timer sendiri.
 */
export function tryoutParts(t: Tryout): ExamPart[] {
  return t.subtests.flatMap(({ subtest, questions }) => {
    const def = getSubtest(subtest);
    if (!def.sections?.length)
      return [
        {
          id: subtest,
          title: def.name,
          subtest,
          durationMs: def.minutes * 60_000,
          questionIds: questions.map((q) => q.id),
        },
      ];
    return def.sections.map((sec) => ({
      id: `${subtest}-${sec.id}`,
      title: `${def.name}: ${sec.title}`,
      subtest,
      durationMs: sec.minutes * 60_000,
      questionIds: questions
        .filter((q) => def.topics.find((tp) => tp.slug === q.topic)?.section === sec.id)
        .map((q) => q.id),
    }));
  });
}

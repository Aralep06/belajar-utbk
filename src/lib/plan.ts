/**
 * Penyusun rencana belajar mingguan dari hari ini sampai hari UTBK. Fungsi murni, dites di tests/plan.test.ts.
 *
 * Aturan:
 * - Minggu terakhir (sampai 2 minggu, maksimal seperempat rencana) menjadi minggu pemantapan:
 *   tanpa topik baru, berisi ulangan topik lemah dan tryout.
 * - Topik yang sudah tuntas (progres 100%) tidak dijadwalkan ulang.
 * - Di dalam satu subtes, topik fundamental selalu sebelum topik UTBK; topik lemah didahulukan
 *   di kelompoknya.
 * - Subtes fokus mendapat giliran dua kali lebih sering, jadi selesai lebih awal.
 * - Tryout lengkap dijadwalkan tiap 4 minggu, tiap minggu pemantapan, dan selalu di minggu terakhir.
 */
import type { TopicKind } from "@/config/subtests";

export interface PlanTopicInput {
  subtest: string;
  slug: string;
  kind: TopicKind;
  /** progres topik 0..100 */
  percent: number;
  /** lemah menurut diagnostik atau akurasi latihan */
  weak: boolean;
}

export interface PlanTopic {
  subtest: string;
  slug: string;
}

export interface PlanWeek {
  index: number;
  start: string;
  end: string;
  phase: "belajar" | "pemantapan";
  topics: PlanTopic[];
  review: PlanTopic[];
  tryout: boolean;
}

export interface PlanInput {
  today: string;
  utbkDate: string;
  /** urutan subtes sesuai konfigurasi */
  subtests: readonly string[];
  focus: readonly string[];
  topics: PlanTopicInput[];
}

export const TRYOUT_EVERY_WEEKS = 4;
export const FOCUS_WEIGHT = 2;

function parse(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
function fmt(d: Date): string {
  return d.toISOString().slice(0, 10);
}
export function addDays(date: string, n: number): string {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + n);
  return fmt(d);
}
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}

/** Urutan topik satu subtes: fundamental dulu, topik lemah lebih dulu di tiap kelompok. */
function subtestQueue(topics: PlanTopicInput[]): PlanTopic[] {
  const pending = topics.filter((t) => t.percent < 100);
  const part = (kind: TopicKind) => {
    const k = pending.filter((t) => t.kind === kind);
    return [...k.filter((t) => t.weak), ...k.filter((t) => !t.weak)];
  };
  return [...part("fundamental"), ...part("materi")].map(({ subtest, slug }) => ({ subtest, slug }));
}

/** Gabungkan antrean tiap subtes secara bergiliran; subtes fokus mendapat `FOCUS_WEIGHT` giliran. */
export function topicQueue(input: Pick<PlanInput, "subtests" | "focus" | "topics">): PlanTopic[] {
  const weakCount = (s: string) => input.topics.filter((t) => t.subtest === s && t.weak).length;
  const order = [...input.subtests].sort((a, b) => {
    const fa = input.focus.includes(a) ? 0 : 1;
    const fb = input.focus.includes(b) ? 0 : 1;
    return fa - fb || weakCount(b) - weakCount(a) || input.subtests.indexOf(a) - input.subtests.indexOf(b);
  });
  const queues = order.map((s) => ({
    weight: input.focus.includes(s) ? FOCUS_WEIGHT : 1,
    items: subtestQueue(input.topics.filter((t) => t.subtest === s)),
  }));
  const out: PlanTopic[] = [];
  while (queues.some((q) => q.items.length)) {
    for (const q of queues) for (let i = 0; i < q.weight && q.items.length; i++) out.push(q.items.shift()!);
  }
  return out;
}

export function buildPlan(input: PlanInput): PlanWeek[] {
  const days = daysBetween(input.today, input.utbkDate);
  if (days <= 0) return [];
  const nWeeks = Math.ceil(days / 7);
  const reviewWeeks = Math.min(2, Math.floor(nWeeks / 4));
  const studyWeeks = nWeeks - reviewWeeks;

  const queue = topicQueue(input);
  // bagi rata: minggu belajar mendapat jumlah topik yang selisihnya paling banyak satu
  const cut = (i: number) => Math.round((i * queue.length) / Math.max(1, studyWeeks));

  // ulangan di minggu pemantapan: topik lemah, subtes fokus dulu
  const weak = input.topics.filter((t) => t.weak);
  const review = [
    ...weak.filter((t) => input.focus.includes(t.subtest)),
    ...weak.filter((t) => !input.focus.includes(t.subtest)),
  ].map(({ subtest, slug }) => ({ subtest, slug }));
  const reviewPerWeek = reviewWeeks ? Math.ceil(review.length / reviewWeeks) : 0;

  const weeks: PlanWeek[] = [];
  for (let i = 0; i < nWeeks; i++) {
    const start = addDays(input.today, 7 * i);
    const end = addDays(input.utbkDate, -1) < addDays(start, 6) ? addDays(input.utbkDate, -1) : addDays(start, 6);
    const study = i < studyWeeks;
    const r = i - studyWeeks;
    weeks.push({
      index: i + 1,
      start,
      end,
      phase: study ? "belajar" : "pemantapan",
      topics: study ? queue.slice(cut(i), cut(i + 1)) : [],
      review: study ? [] : review.slice(r * reviewPerWeek, (r + 1) * reviewPerWeek),
      tryout: !study || (i + 1) % TRYOUT_EVERY_WEEKS === 0 || i === nWeeks - 1,
    });
  }
  return weeks;
}

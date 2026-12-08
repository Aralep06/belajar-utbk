import { describe, expect, it } from "vitest";
import { SUBTESTS } from "@/config/subtests";
import { buildPlan, daysBetween, topicQueue, type PlanTopicInput } from "@/lib/plan";

const allTopics = (over: (t: PlanTopicInput) => Partial<PlanTopicInput> = () => ({})): PlanTopicInput[] =>
  SUBTESTS.flatMap((s) =>
    s.topics.map((t) => {
      const base: PlanTopicInput = { subtest: s.id, slug: t.slug, kind: t.kind, percent: 0, weak: false };
      return { ...base, ...over(base) };
    }),
  );
const subtests = SUBTESTS.map((s) => s.id);
const input = (topics = allTopics(), focus = ["pu", "lbe"]) => ({
  today: "2026-12-08",
  utbkDate: "2027-04-20",
  subtests,
  focus,
  topics,
});

describe("rencana belajar", () => {
  it("menjadwalkan setiap topik yang belum tuntas tepat sekali", () => {
    const weeks = buildPlan(input());
    const scheduled = weeks.flatMap((w) => w.topics.map((t) => `${t.subtest}/${t.slug}`));
    expect(scheduled.length).toBe(allTopics().length);
    expect(new Set(scheduled).size).toBe(scheduled.length);
  });

  it("minggu tidak melewati hari UTBK dan minggu terakhir berisi tryout", () => {
    const weeks = buildPlan(input());
    expect(weeks).toHaveLength(Math.ceil(daysBetween("2026-12-08", "2027-04-20") / 7));
    expect(weeks[0].start).toBe("2026-12-08");
    expect(weeks.at(-1)!.end).toBe("2027-04-19");
    expect(weeks.at(-1)!.tryout).toBe(true);
    expect(weeks.at(-1)!.phase).toBe("pemantapan");
    expect(weeks.filter((w) => w.phase === "pemantapan").every((w) => w.topics.length === 0)).toBe(true);
    expect(weeks.filter((w) => w.tryout).length).toBeGreaterThanOrEqual(4);
    const sizes = weeks.filter((w) => w.phase === "belajar").map((w) => w.topics.length);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  });

  it("topik fundamental selalu sebelum topik UTBK di subtes yang sama", () => {
    const q = topicQueue(input());
    for (const s of SUBTESTS) {
      const kinds = q.filter((t) => t.subtest === s.id).map((t) => s.topics.find((x) => x.slug === t.slug)!.kind);
      expect(kinds.lastIndexOf("fundamental")).toBeLessThan(Math.max(0, kinds.indexOf("materi")) || kinds.length);
    }
  });

  it("subtes fokus selesai lebih awal dan topik lemah didahulukan", () => {
    const topics = allTopics((t) => ({ weak: t.subtest === "pk" && t.slug === "statistika" }));
    const q = topicQueue(input(topics, ["lbe"]));
    expect(q[0].subtest).toBe("lbe");
    const lastLbe = q.map((t) => t.subtest).lastIndexOf("lbe");
    const lastPk = q.map((t) => t.subtest).lastIndexOf("pk");
    expect(lastLbe).toBeLessThan(lastPk);
    const pk = q.filter((t) => t.subtest === "pk").map((t) => t.slug);
    expect(pk.indexOf("statistika")).toBe(pk.filter((s) => SUBTESTS[3].topics.find((x) => x.slug === s)!.kind === "fundamental").length);
  });

  it("topik tuntas tidak dijadwalkan; topik lemah diulang di minggu pemantapan", () => {
    const topics = allTopics((t) => ({ percent: t.subtest === "pu" ? 100 : 0, weak: t.slug === "main-idea" }));
    const weeks = buildPlan(input(topics));
    expect(weeks.flatMap((w) => w.topics).some((t) => t.subtest === "pu")).toBe(false);
    expect(weeks.flatMap((w) => w.review)).toEqual([{ subtest: "lbe", slug: "main-idea" }]);
  });

  it("tanggal UTBK yang sudah lewat menghasilkan rencana kosong; waktu singkat tetap memuat semua topik", () => {
    expect(buildPlan({ ...input(), utbkDate: "2026-12-01" })).toEqual([]);
    const short = buildPlan({ ...input(), utbkDate: "2026-12-20" });
    expect(short).toHaveLength(2);
    expect(short.flatMap((w) => w.topics).length).toBe(allTopics().length);
  });
});

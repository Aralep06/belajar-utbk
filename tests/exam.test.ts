import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getSubtest, SUBTEST_IDS, type SubtestId } from "@/config/subtests";
import {
  diagnosticRecommendation,
  orderForExam,
  pickDiagnostic,
  pickPractice,
  practiceDurationMs,
  seededRandom,
  tryoutParts,
} from "@/lib/exam/compose";
import { gradeExam, summarize, summarizeBy, formatDuration } from "@/lib/exam/score";
import {
  answer,
  closePart,
  currentQuestionId,
  finishExam,
  formatClock,
  goTo,
  remainingMs,
  resume,
  startExam,
  tick,
  toggleDoubt,
  type ExamPart,
} from "@/lib/exam/session";
import { questionFileSchema, type Question } from "@/lib/schema";

function pool(subtest: SubtestId): Question[] {
  const dir = path.join(process.cwd(), "content", subtest, "soal");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .flatMap((f) => questionFileSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))));
}

const parts: ExamPart[] = [
  { id: "a", title: "A", subtest: "pu", durationMs: 60_000, questionIds: ["q1", "q2"] },
  { id: "b", title: "B", subtest: "pu", durationMs: 30_000, questionIds: ["q3"] },
];

describe("sesi ujian", () => {
  it("menghitung sisa waktu per bagian dan menutup bagian saat waktu habis", () => {
    const s0 = startExam("tryout", parts, 0);
    expect(remainingMs(s0, 10_000)).toBe(50_000);
    const s1 = tick(s0, 61_000);
    expect(s1.partIndex).toBe(1);
    expect(s1.partStartedAt[1]).toBe(60_000);
    expect(remainingMs(s1, 61_000)).toBe(29_000);
    expect(remainingMs(s1, 59_000)).toBe(30_000);
  });

  it("menutup beberapa bagian sekaligus kalau halaman lama tertutup", () => {
    const s = tick(startExam("tryout", parts, 0), 200_000);
    expect(s.finishedAt).toBe(90_000);
  });

  it("bagian yang sudah ditutup tidak bisa diubah lagi", () => {
    let s = startExam("tryout", parts, 0);
    s = answer(s, "q1", { type: "mcq", value: "A" });
    s = closePart(s, 5_000);
    s = answer(s, "q1", { type: "mcq", value: "B" });
    s = toggleDoubt(s, "q2");
    expect(s.responses.q1).toEqual({ type: "mcq", value: "A" });
    expect(s.doubtful).toEqual([]);
    s = toggleDoubt(s, "q3");
    expect(s.doubtful).toEqual(["q3"]);
  });

  it("mencatat waktu per soal saat berpindah soal dan saat bagian ditutup", () => {
    let s = startExam("subtes", parts, 0);
    s = goTo(s, 1, 4_000);
    expect(currentQuestionId(s)).toBe("q2");
    s = goTo(s, 0, 10_000);
    s = closePart(s, 12_000);
    expect(s.timeMs).toEqual({ q1: 6_000, q2: 6_000 });
    s = finishExam(s, 20_000);
    expect(s.timeMs.q3).toBe(8_000);
    expect(s.finishedAt).toBe(20_000);
  });

  it("setelah dimuat ulang, waktu saat halaman tertutup tidak masuk waktu soal", () => {
    let s = startExam("subtes", parts, 0);
    s = resume(s, 40_000);
    s = goTo(s, 1, 45_000);
    expect(s.timeMs.q1).toBe(5_000);
  });

  it("bagian tanpa batas waktu tidak pernah ditutup otomatis", () => {
    const s = tick(startExam("diagnostik", [{ ...parts[0], durationMs: null }], 0), 10 ** 9);
    expect(s.finishedAt).toBeNull();
    expect(remainingMs(s, 5)).toBeNull();
  });

  it("memformat jam", () => {
    expect(formatClock(65_000)).toBe("1:05");
    expect(formatClock(3_600_000 + 61_000)).toBe("1:01:01");
    expect(formatClock(400)).toBe("0:01");
    expect(formatDuration(45_000)).toBe("45 dtk");
    expect(formatDuration(125_000)).toBe("2 mnt 05 dtk");
  });
});

describe("penilaian sesi", () => {
  const qs = pool("pk").slice(0, 10);
  const correctOf = (q: Question) =>
    q.type === "mcq" ? { type: "mcq" as const, value: q.answer as string } : undefined;

  it("menghitung benar, salah, kosong, dan estimasi berbobot", () => {
    const mcq = qs.filter((q) => q.type === "mcq");
    const [a, b, c] = mcq;
    const wrongKey = a.options!.find((o) => o.key !== a.answer)!.key;
    const out = gradeExam([a, b, c], { [a.id]: { type: "mcq", value: wrongKey }, [b.id]: correctOf(b) }, { [a.id]: 1000 });
    const s = summarize(out);
    expect([s.correct, s.wrong, s.blank]).toEqual([1, 1, 1]);
    expect(s.percent).toBeCloseTo(33.3, 1);
    const totalW = a.difficulty + b.difficulty + c.difficulty;
    expect(s.weighted).toBeCloseTo(Math.round((1000 * b.difficulty) / totalW) / 10, 5);
    expect(s.timeMs).toBe(1000);
    expect(summarizeBy(out, (o) => o.subtest)).toHaveLength(1);
  });
});

describe("penyusunan soal", () => {
  it("latihan subtes mengambil soal merata dari tiap topik, tanpa duplikat", () => {
    for (const id of SUBTEST_IDS) {
      const def = getSubtest(id);
      const picked = pickPractice(id, pool(id), def.questions, seededRandom(7));
      expect(picked).toHaveLength(def.questions);
      expect(new Set(picked.map((q) => q.id)).size).toBe(def.questions);
      const perTopic = new Map<string, number>();
      for (const q of picked) perTopic.set(q.topic, (perTopic.get(q.topic) ?? 0) + 1);
      const counts = [...perTopic.values()];
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(def.sections ? 4 : 1);
    }
  });

  it("latihan PU memuat tiap sub-bagian sama banyak dan berurutan", () => {
    const def = getSubtest("pu");
    const picked = pickPractice("pu", pool("pu"), 30, seededRandom(3));
    const sec = picked.map((q) => def.topics.find((t) => t.slug === q.topic)!.section);
    expect(sec).toEqual([...Array(10).fill("induktif"), ...Array(10).fill("deduktif"), ...Array(10).fill("kuantitatif")]);
  });

  it("soal yang belum pernah dijawab didahulukan", () => {
    const all = pool("lbe");
    // separuh soal tiap topik sudah pernah dijawab
    const seen = new Set(all.filter((_, i) => i % 2 === 0).map((q) => q.id));
    const picked = pickPractice("lbe", all, 20, seededRandom(1), seen);
    expect(picked.every((q) => !seen.has(q.id))).toBe(true);
  });

  it("durasi latihan mengikuti rasio waktu asli", () => {
    expect(practiceDurationMs("pu", 30)).toBe(30 * 60_000);
    expect(practiceDurationMs("lbi", 10)).toBe(850_000);
  });

  it("diagnostik berisi 10 soal dari topik berbeda bila topiknya cukup", () => {
    for (const id of SUBTEST_IDS) {
      const d = pickDiagnostic(id, pool(id), seededRandom(11));
      expect(d).toHaveLength(10);
      expect(new Set(d.map((q) => q.id)).size).toBe(10);
      if (getSubtest(id).topics.length >= 10) expect(new Set(d.map((q) => q.topic)).size).toBe(10);
    }
  });

  it("rekomendasi diagnostik mendahulukan topik fundamental yang salah", () => {
    const r = diagnosticRecommendation("pu", [
      { topic: "silogisme", correct: false },
      { topic: "kuantor", correct: false },
      { topic: "pola-bilangan", correct: true },
      { topic: "pola-bilangan", correct: false },
    ]);
    expect(r.weak).toEqual(["kuantor", "silogisme", "pola-bilangan"]);
    expect(r.strong).toEqual([]);
  });

  it("soal berstimulus sama diletakkan berdekatan", () => {
    const qs = pool("pm");
    const ordered = orderForExam("pm", [qs[5], qs[0], qs[6], qs[1]]);
    const stim = ordered.map((q) => q.stimulusId ?? q.id);
    for (let i = 2; i < stim.length; i++) if (stim[i] === stim[i - 2]) expect(stim[i - 1]).toBe(stim[i]);
  });

  it("bagian tryout mengikuti konfigurasi, PU dipecah per sub-bagian", () => {
    const subtests = SUBTEST_IDS.map((id) => ({ subtest: id, questions: pickPractice(id, pool(id), getSubtest(id).questions, seededRandom(5)) }));
    const ps = tryoutParts({ id: "x", title: "x", subtests });
    expect(ps.map((p) => p.id).slice(0, 3)).toEqual(["pu-induktif", "pu-deduktif", "pu-kuantitatif"]);
    expect(ps).toHaveLength(SUBTEST_IDS.length + 2);
    expect(ps.reduce((n, p) => n + p.questionIds.length, 0)).toBe(160);
    expect(ps.reduce((n, p) => n + (p.durationMs ?? 0), 0)).toBe(195 * 60_000);
  });
});

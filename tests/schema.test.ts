import { describe, expect, it } from "vitest";
import { questionSchema } from "@/lib/schema";

const opts = (["A", "B", "C", "D", "E"] as const).map((key) => ({ key, text: `opsi ${key}` }));
const base = { id: "pu-silogisme-001", subtest: "pu", topic: "silogisme", difficulty: 2, prompt: "Soal", explanation: "Langkah." };
const ok = (q: object) => questionSchema.safeParse(q).success;

describe("questionSchema", () => {
  it("menerima soal valid untuk keempat tipe", () => {
    expect(ok({ ...base, type: "mcq", options: opts, answer: "C", whyWrong: { A: "x" } })).toBe(true);
    expect(ok({ ...base, type: "multi", options: opts, answer: ["A", "E"] })).toBe(true);
    expect(ok({ ...base, type: "true-false", statements: [{ text: "a", correct: true }, { text: "b", correct: false }] })).toBe(true);
    expect(ok({ ...base, type: "short", answer: 4.5 })).toBe(true);
  });

  it("menolak kunci yang tidak cocok dengan tipe soal", () => {
    expect(ok({ ...base, type: "mcq", options: opts, answer: "F" })).toBe(false);
    expect(ok({ ...base, type: "mcq", options: opts, answer: ["A"] })).toBe(false);
    expect(ok({ ...base, type: "multi", options: opts, answer: ["A"] })).toBe(false);
    expect(ok({ ...base, type: "multi", options: opts, answer: "A" })).toBe(false);
    expect(ok({ ...base, type: "short", answer: "4,5" })).toBe(false);
    expect(ok({ ...base, type: "true-false", statements: [{ text: "a", correct: true }] })).toBe(false);
    expect(ok({ ...base, type: "true-false", answer: "A", statements: [{ text: "a", correct: true }, { text: "b", correct: true }] })).toBe(false);
  });

  it("menolak whyWrong untuk opsi benar, opsi tak berurutan, field asing, dan ID tak valid", () => {
    expect(ok({ ...base, type: "mcq", options: opts, answer: "C", whyWrong: { C: "x" } })).toBe(false);
    expect(ok({ ...base, type: "mcq", options: [opts[0], opts[2]], answer: "A" })).toBe(false);
    expect(ok({ ...base, type: "short", answer: 1, extra: true })).toBe(false);
    expect(ok({ ...base, id: "PU 001", type: "short", answer: 1 })).toBe(false);
    expect(ok({ ...base, subtest: "xx", type: "short", answer: 1 })).toBe(false);
  });
});

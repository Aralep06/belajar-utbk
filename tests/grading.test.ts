import { describe, expect, it } from "vitest";
import { gradeQuestion, parseShortAnswer } from "@/lib/grading";
import type { Question } from "@/lib/schema";

const base = { subtest: "pk", topic: "statistika", difficulty: 1, prompt: "?", explanation: "." } as const;
const opts = (["A", "B", "C", "D", "E"] as const).map((key) => ({ key, text: key }));

describe("parseShortAnswer", () => {
  it.each([
    ["12,5", 12.5],
    ["12.5", 12.5],
    [" 1 2 , 5 ", 12.5],
    ["-3", -3],
    [",5", 0.5],
    ["7", 7],
  ])("%s -> %s", (input, expected) => expect(parseShortAnswer(input)).toBe(expected));

  it.each(["", "abc", "1,2,3", "1.2.3", "12a", "--1"])("%s bukan angka", (input) =>
    expect(parseShortAnswer(input)).toBeNull(),
  );
});

describe("gradeQuestion", () => {
  it("mcq", () => {
    const q: Question = { ...base, id: "a", type: "mcq", options: opts, answer: "B" };
    expect(gradeQuestion(q, { type: "mcq", value: "B" }).correct).toBe(true);
    expect(gradeQuestion(q, { type: "mcq", value: "C" })).toMatchObject({ answered: true, correct: false });
    expect(gradeQuestion(q, { type: "mcq", value: null }).answered).toBe(false);
    expect(gradeQuestion(q, undefined).answered).toBe(false);
  });

  it("multi: benar hanya kalau semua opsi dinilai tepat, dan menghitung bagian", () => {
    const q: Question = { ...base, id: "b", type: "multi", options: opts, answer: ["A", "C"] };
    expect(gradeQuestion(q, { type: "multi", value: ["C", "A"] })).toMatchObject({
      correct: true,
      partsCorrect: 5,
      partsTotal: 5,
    });
    expect(gradeQuestion(q, { type: "multi", value: ["A"] })).toMatchObject({ correct: false, partsCorrect: 4 });
    expect(gradeQuestion(q, { type: "multi", value: ["A", "C", "D"] }).partsCorrect).toBe(4);
    expect(gradeQuestion(q, { type: "multi", value: [] }).answered).toBe(false);
  });

  it("benar-salah: hitung pernyataan yang tepat", () => {
    const q: Question = {
      ...base,
      id: "c",
      type: "true-false",
      statements: [
        { text: "1", correct: true },
        { text: "2", correct: false },
        { text: "3", correct: true },
      ],
    };
    expect(gradeQuestion(q, { type: "true-false", value: [true, false, true] }).correct).toBe(true);
    expect(gradeQuestion(q, { type: "true-false", value: [true, true, null] })).toMatchObject({
      answered: true,
      correct: false,
      partsCorrect: 1,
      partsTotal: 3,
    });
    expect(gradeQuestion(q, { type: "true-false", value: [null, null, null] }).answered).toBe(false);
  });

  it("isian: koma, titik, dan spasi diterima", () => {
    const q: Question = { ...base, id: "d", type: "short", answer: 12.5 };
    for (const v of ["12,5", "12.5", " 12 ,5"]) expect(gradeQuestion(q, { type: "short", value: v }).correct).toBe(true);
    expect(gradeQuestion(q, { type: "short", value: "12" }).correct).toBe(false);
    expect(gradeQuestion(q, { type: "short", value: "dua belas" })).toMatchObject({ answered: true, correct: false });
    expect(gradeQuestion(q, { type: "short", value: "  " }).answered).toBe(false);
  });
});

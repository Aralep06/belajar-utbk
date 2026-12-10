import { z } from "zod";
import { SOURCE_IDS } from "@/config/sources";
import { SUBTEST_IDS, TOPIC_KINDS } from "@/config/subtests";

export const OPTION_KEYS = ["A", "B", "C", "D", "E"] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

export const QUESTION_TYPES = ["mcq", "multi", "true-false", "short"] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

const subtestId = z.enum(SUBTEST_IDS);
const nonEmpty = z.string().trim().min(1);
const idPattern = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ID harus huruf kecil, angka, dan tanda hubung");

const optionSchema = z.object({ key: z.enum(OPTION_KEYS), text: nonEmpty });
const statementSchema = z.object({ text: nonEmpty, correct: z.boolean() });

export const questionSchema = z
  .object({
    id: idPattern,
    subtest: subtestId,
    topic: idPattern,
    difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    type: z.enum(QUESTION_TYPES),
    stimulusId: idPattern.optional(),
    prompt: nonEmpty,
    options: z.array(optionSchema).optional(),
    statements: z.array(statementSchema).optional(),
    answer: z.union([z.string(), z.array(z.string()), z.number()]).optional(),
    explanation: nonEmpty,
    whyWrong: z.record(z.string(), nonEmpty).optional(),
    /** soal dari pihak luar (lihat `src/config/sources.ts`); kosong = ditulis sendiri */
    source: z.enum(SOURCE_IDS).optional(),
    /** letak soal di sumber, mis. "PU Day 1 no. 5" */
    sourceRef: nonEmpty.optional(),
  })
  .strict()
  .superRefine((q, ctx) => {
    const issue = (message: string, path: string[] = []) =>
      ctx.addIssue({ code: "custom", message, path });

    const keys = q.options?.map((o) => o.key) ?? [];
    if (new Set(keys).size !== keys.length) issue("Kunci opsi duplikat", ["options"]);
    if (q.options && keys.join("") !== OPTION_KEYS.slice(0, keys.length).join("")) {
      issue("Opsi harus berurutan mulai dari A", ["options"]);
    }

    switch (q.type) {
      case "mcq": {
        if (!q.options || q.options.length < 2) issue("Soal mcq butuh minimal 2 opsi", ["options"]);
        if (typeof q.answer !== "string") issue("Kunci mcq harus satu huruf opsi", ["answer"]);
        else if (!keys.includes(q.answer as OptionKey))
          issue(`Kunci "${q.answer}" tidak ada di opsi`, ["answer"]);
        if (q.statements) issue("Soal mcq tidak memakai statements", ["statements"]);
        break;
      }
      case "multi": {
        if (!q.options || q.options.length < 3) issue("Soal multi butuh minimal 3 opsi", ["options"]);
        if (!Array.isArray(q.answer)) {
          issue("Kunci multi harus array huruf opsi", ["answer"]);
        } else {
          if (q.answer.length < 2) issue("Soal multi harus punya lebih dari satu jawaban benar", ["answer"]);
          if (new Set(q.answer).size !== q.answer.length) issue("Kunci multi duplikat", ["answer"]);
          for (const a of q.answer)
            if (!keys.includes(a as OptionKey)) issue(`Kunci "${a}" tidak ada di opsi`, ["answer"]);
          if (q.options && q.answer.length >= q.options.length)
            issue("Semua opsi benar: pakai tipe lain", ["answer"]);
        }
        if (q.statements) issue("Soal multi tidak memakai statements", ["statements"]);
        break;
      }
      case "true-false": {
        if (!q.statements || q.statements.length < 2)
          issue("Soal benar-salah butuh minimal 2 pernyataan", ["statements"]);
        if (q.options) issue("Soal benar-salah tidak memakai options", ["options"]);
        if (q.answer !== undefined) issue("Kunci benar-salah ditulis di statements[].correct", ["answer"]);
        break;
      }
      case "short": {
        if (typeof q.answer !== "number" || !Number.isFinite(q.answer))
          issue("Kunci isian harus angka", ["answer"]);
        if (q.options || q.statements) issue("Soal isian tidak memakai options/statements");
        break;
      }
    }

    if (q.whyWrong) {
      const correct = new Set(
        typeof q.answer === "string" ? [q.answer] : Array.isArray(q.answer) ? q.answer : [],
      );
      for (const k of Object.keys(q.whyWrong)) {
        if (!keys.includes(k as OptionKey)) issue(`whyWrong memuat opsi "${k}" yang tidak ada`, ["whyWrong"]);
        else if (correct.has(k)) issue(`whyWrong memuat opsi benar "${k}"`, ["whyWrong"]);
      }
    }
  });

export type Question = z.infer<typeof questionSchema>;

export const questionFileSchema = z.array(questionSchema);

export const stimulusSchema = z
  .object({
    id: idPattern,
    subtest: subtestId,
    title: z.string().optional(),
    body: nonEmpty,
  })
  .strict();
export type Stimulus = z.infer<typeof stimulusSchema>;
export const stimulusFileSchema = z.array(stimulusSchema);

/** Paket tryout: soal ditulis langsung di paket, dikelompokkan per subtes sesuai urutan konfigurasi. */
export const tryoutSchema = z
  .object({
    id: idPattern,
    title: nonEmpty,
    subtests: z.array(
      z.object({ subtest: subtestId, questions: z.array(questionSchema) }).strict(),
    ),
  })
  .strict();
export type Tryout = z.infer<typeof tryoutSchema>;

/** Frontmatter file MDX materi. */
export const topicFrontmatterSchema = z
  .object({
    title: nonEmpty,
    topic: idPattern,
    kind: z.enum(TOPIC_KINDS),
    summary: z.string().optional(),
  })
  .strict();
export type TopicFrontmatter = z.infer<typeof topicFrontmatterSchema>;

/**
 * Bank soal asli dari sumber luar (`content/asli/*.json`): satu file per subtes dan sumber,
 * dikelompokkan per sesi ujian. ID set berawalan ID bank, ID soal berawalan ID set.
 */
export const realBankSchema = z
  .object({
    id: idPattern,
    subtest: subtestId,
    source: z.enum(SOURCE_IDS),
    title: nonEmpty,
    sets: z.array(z.object({ id: idPattern, title: nonEmpty, questions: z.array(questionSchema).min(1) }).strict()).min(1),
  })
  .strict();
export type RealBank = z.infer<typeof realBankSchema>;

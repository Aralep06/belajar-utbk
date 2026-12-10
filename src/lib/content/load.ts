import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { SUBTESTS, getSubtest, type SubtestId } from "@/config/subtests";
import {
  questionFileSchema,
  realBankSchema,
  stimulusFileSchema,
  topicFrontmatterSchema,
  tryoutSchema,
  type Question,
  type RealBank,
  type Stimulus,
  type TopicFrontmatter,
  type Tryout,
} from "@/lib/schema";
import type { QuestionRef } from "@/lib/progress/stats";
import { renderQuestion, renderStimulus } from "./render";

const CONTENT = path.join(process.cwd(), "content");

function jsonFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => path.join(dir, f));
}

/** Soal latihan satu subtes. Konten sudah dicek `npm run validate`, di sini tetap diparse supaya tipenya aman. */
export const getQuestions = cache((subtest: SubtestId): Question[] => {
  return jsonFiles(path.join(CONTENT, subtest, "soal")).flatMap((f) =>
    questionFileSchema.parse(JSON.parse(fs.readFileSync(f, "utf8"))),
  );
});

export function getTopicQuestions(subtest: SubtestId, topic: string): Question[] {
  return getQuestions(subtest).filter((q) => q.topic === topic);
}

export const getStimuli = cache((): Map<string, Stimulus> => {
  const map = new Map<string, Stimulus>();
  for (const f of jsonFiles(path.join(CONTENT, "stimulus")))
    for (const s of stimulusFileSchema.parse(JSON.parse(fs.readFileSync(f, "utf8")))) map.set(s.id, s);
  return map;
});

/** Stimulus yang dipakai sekumpulan soal, sebagai objek biasa supaya bisa dikirim ke komponen klien. */
export function stimuliFor(questions: Question[]): Record<string, Stimulus> {
  const all = getStimuli();
  const out: Record<string, Stimulus> = {};
  for (const q of questions) if (q.stimulusId && all.has(q.stimulusId)) out[q.stimulusId] = all.get(q.stimulusId)!;
  return out;
}

/** Indeks ringan seluruh soal latihan untuk menghitung progres di klien. */
export const getQuestionIndex = cache((subtests: readonly SubtestId[]): QuestionRef[] =>
  subtests.flatMap((s) => getQuestions(s).map(({ id, subtest, topic }) => ({ id, subtest, topic }))),
);

export interface TopicDoc {
  frontmatter: TopicFrontmatter;
  body: string;
}

/** File MDX untuk satu topik, dicari di folder sesuai jenis topiknya. */
export const getTopicDoc = cache((subtest: SubtestId, slug: string): TopicDoc | null => {
  const topic = getSubtest(subtest).topics.find((t) => t.slug === slug);
  if (!topic) return null;
  const file = path.join(CONTENT, subtest, topic.kind, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  return { frontmatter: topicFrontmatterSchema.parse(data), body: content };
});

export function hasTopicDoc(subtest: SubtestId, slug: string): boolean {
  return getTopicDoc(subtest, slug) !== null;
}

/** Semua paket tryout di content/tryout, urut nama file. */
export const getTryouts = cache((): Tryout[] =>
  jsonFiles(path.join(CONTENT, "tryout")).map((f) => tryoutSchema.parse(JSON.parse(fs.readFileSync(f, "utf8")))),
);

export function getTryout(id: string): Tryout | undefined {
  return getTryouts().find((t) => t.id === id);
}

/** Data satu kelompok soal yang dikirim ke klien: soal beserta stimulus yang dipakainya. */
export interface QuestionBundle {
  questions: Question[];
  stimuli: Record<string, Stimulus>;
}

/** Bundel siap kirim ke klien: teks Markdown soal dan stimulus sudah dirender menjadi HTML. */
export function clientBundle(questions: Question[]): QuestionBundle {
  const stimuli = stimuliFor(questions);
  return {
    questions: questions.map(renderQuestion),
    stimuli: Object.fromEntries(Object.entries(stimuli).map(([id, s]) => [id, renderStimulus(s)])),
  };
}

/** Paket tryout siap kirim ke klien, dengan HTML hasil render seperti `clientBundle`. */
export function clientTryout(t: Tryout): { tryout: Tryout; stimuli: Record<string, Stimulus> } {
  const { stimuli } = clientBundle(t.subtests.flatMap((s) => s.questions));
  return { tryout: { ...t, subtests: t.subtests.map((s) => ({ ...s, questions: s.questions.map(renderQuestion) })) }, stimuli };
}

/** Bank soal asli dari sumber luar (content/asli), urut subtes sesuai konfigurasi lalu nama file. */
export const getRealBanks = cache((): RealBank[] => {
  const order = SUBTESTS.map((s) => s.id as string);
  return jsonFiles(path.join(CONTENT, "asli"))
    .map((f) => realBankSchema.parse(JSON.parse(fs.readFileSync(f, "utf8"))))
    .sort((a, b) => order.indexOf(a.subtest) - order.indexOf(b.subtest));
});

export function getRealBank(id: string): RealBank | undefined {
  return getRealBanks().find((b) => b.id === id);
}

export function findRealSet(setId: string): { bank: RealBank; set: RealBank["sets"][number] } | undefined {
  for (const bank of getRealBanks()) {
    const set = bank.sets.find((s) => s.id === setId);
    if (set) return { bank, set };
  }
  return undefined;
}

/** Ringkasan bank tanpa isi soal, untuk daftar dan untuk dikirim bersama bundel. */
export interface RealBankInfo {
  id: string;
  subtest: SubtestId;
  source: string;
  title: string;
  sets: { id: string; title: string; questionIds: string[] }[];
}

export function realBankInfo(b: RealBank): RealBankInfo {
  return {
    id: b.id,
    subtest: b.subtest,
    source: b.source,
    title: b.title,
    sets: b.sets.map((s) => ({ id: s.id, title: s.title, questionIds: s.questions.map((q) => q.id) })),
  };
}

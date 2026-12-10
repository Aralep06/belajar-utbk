import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { ZodError } from "zod";
import {
  SUBTESTS,
  TOPIC_KINDS,
  type SubtestDef,
  type SubtestId,
} from "@/config/subtests";
import { MIN_EXAMPLES_PER_TOPIC, TOPIC_SECTIONS } from "@/config/topic-page";
import {
  questionFileSchema,
  realBankSchema,
  stimulusFileSchema,
  topicFrontmatterSchema,
  tryoutSchema,
  type Question,
  type Stimulus,
} from "@/lib/schema";

export const MIN_QUESTIONS_PER_TOPIC = 10;
/** Target sebaran kesulitan soal latihan per subtes: mudah/sedang/sulit. */
export const DIFFICULTY_TARGET = { 1: 0.3, 2: 0.5, 3: 0.2 } as const;

export interface ValidationReport {
  errors: string[];
  warnings: string[];
  stats: { questions: number; stimuli: number; tryouts: number; topicPages: number; realQuestions: number };
}

function formatZod(file: string, err: ZodError): string[] {
  return err.issues.map((i) => `${file}: ${i.path.join(".") || "(root)"}: ${i.message}`);
}

function listFiles(dir: string, ext: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => path.join(dir, f));
}

function readJson(file: string, errors: string[]): unknown {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    errors.push(`${file}: JSON tidak valid (${(e as Error).message})`);
    return undefined;
  }
}

/** Halaman topik wajib memuat judul bagian berurutan dan minimal dua contoh soal. */
export function checkTopicBody(file: string, body: string): string[] {
  const errors: string[] = [];
  const headings = [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);
  const required = TOPIC_SECTIONS.filter((s) => s.inMdx).map((s) => s.title);
  let pos = -1;
  for (const title of required) {
    const at = headings.indexOf(title);
    if (at < 0) errors.push(`${file}: tidak ada judul "## ${title}"`);
    else if (at < pos) errors.push(`${file}: judul "## ${title}" tidak sesuai urutan bagian`);
    else pos = at;
  }
  const examples = (body.match(/<Contoh[\s>]/g) ?? []).length;
  if (examples < MIN_EXAMPLES_PER_TOPIC)
    errors.push(`${file}: baru ${examples} <Contoh>, minimal ${MIN_EXAMPLES_PER_TOPIC}`);
  return errors;
}

/**
 * Memeriksa seluruh folder konten terhadap skema Zod dan konfigurasi subtes.
 * `subtests` bisa diganti di tes; aplikasi selalu memakai konfigurasi asli.
 */
export function validateContent(
  root: string,
  subtests: readonly SubtestDef[] = SUBTESTS,
): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];
  const rel = (f: string) => path.relative(root, f);

  const ids = new Map<string, string>(); // id soal -> file
  const stimuli = new Map<string, Stimulus>();
  const usedStimuli = new Set<string>();
  const allQuestions: { q: Question; file: string; folderSubtest?: SubtestId }[] = [];
  let topicPages = 0;
  let tryouts = 0;
  let realQuestions = 0;

  // 1. Stimulus
  for (const file of listFiles(path.join(root, "stimulus"), ".json")) {
    const data = readJson(file, errors);
    if (data === undefined) continue;
    const parsed = stimulusFileSchema.safeParse(data);
    if (!parsed.success) {
      errors.push(...formatZod(rel(file), parsed.error));
      continue;
    }
    for (const s of parsed.data) {
      if (stimuli.has(s.id)) errors.push(`${rel(file)}: stimulus "${s.id}" duplikat`);
      stimuli.set(s.id, s);
    }
  }

  // 2. Materi MDX dan soal per subtes
  for (const st of subtests) {
    for (const kind of TOPIC_KINDS) {
      for (const file of listFiles(path.join(root, st.id, kind), ".mdx")) {
        topicPages++;
        const parsedFile = matter(fs.readFileSync(file, "utf8"));
        errors.push(...checkTopicBody(rel(file), parsedFile.content));
        const fm = topicFrontmatterSchema.safeParse(parsedFile.data);
        if (!fm.success) {
          errors.push(...formatZod(rel(file), fm.error));
          continue;
        }
        const topic = st.topics.find((t) => t.slug === fm.data.topic);
        if (!topic) errors.push(`${rel(file)}: topik "${fm.data.topic}" tidak terdaftar di ${st.id}`);
        else if (topic.kind !== kind || fm.data.kind !== kind)
          errors.push(`${rel(file)}: topik "${topic.slug}" berjenis ${topic.kind}, bukan ${kind}`);
      }
    }
    for (const file of listFiles(path.join(root, st.id, "soal"), ".json")) {
      const data = readJson(file, errors);
      if (data === undefined) continue;
      const parsed = questionFileSchema.safeParse(data);
      if (!parsed.success) {
        errors.push(...formatZod(rel(file), parsed.error));
        continue;
      }
      for (const q of parsed.data) allQuestions.push({ q, file: rel(file), folderSubtest: st.id });
    }
  }

  // 3. Tryout
  for (const file of listFiles(path.join(root, "tryout"), ".json")) {
    const data = readJson(file, errors);
    if (data === undefined) continue;
    const parsed = tryoutSchema.safeParse(data);
    if (!parsed.success) {
      errors.push(...formatZod(rel(file), parsed.error));
      continue;
    }
    tryouts++;
    const t = parsed.data;
    const order = t.subtests.map((s) => s.subtest).join(",");
    const expected = subtests.map((s) => s.id).join(",");
    if (order !== expected)
      errors.push(`${rel(file)}: urutan subtes ${order} harus sama dengan konfigurasi ${expected}`);
    for (const block of t.subtests) {
      const def = subtests.find((s) => s.id === block.subtest);
      if (!def) continue;
      if (block.questions.length !== def.questions)
        errors.push(
          `${rel(file)}: ${def.id} berisi ${block.questions.length} soal, konfigurasi meminta ${def.questions}`,
        );
      if (def.sections) {
        // Soal harus dikelompokkan per sub-bagian sesuai urutan konfigurasi.
        let i = 0;
        for (const sec of def.sections) {
          const chunk = block.questions.slice(i, i + sec.questions);
          i += sec.questions;
          const off = chunk.filter((q) => def.topics.find((x) => x.slug === q.topic)?.section !== sec.id);
          if (off.length)
            errors.push(
              `${rel(file)}: ${def.id} bagian ${sec.id} memuat soal dari bagian lain: ${off.map((q) => q.id).join(", ")}`,
            );
        }
      }
      for (const q of block.questions) {
        if (q.subtest !== block.subtest)
          errors.push(`${rel(file)}: soal ${q.id} bersubtes ${q.subtest} tetapi ada di blok ${block.subtest}`);
        allQuestions.push({ q, file: rel(file) });
      }
    }
  }

  // 3b. Bank soal asli dari sumber luar
  for (const file of listFiles(path.join(root, "asli"), ".json")) {
    const data = readJson(file, errors);
    if (data === undefined) continue;
    const parsed = realBankSchema.safeParse(data);
    if (!parsed.success) {
      errors.push(...formatZod(rel(file), parsed.error));
      continue;
    }
    const bank = parsed.data;
    if (path.basename(file, ".json") !== bank.id) errors.push(`${rel(file)}: nama file harus sama dengan id bank "${bank.id}"`);
    if (!subtests.some((s) => s.id === bank.subtest)) errors.push(`${rel(file)}: subtes "${bank.subtest}" tidak ada di konfigurasi`);
    const setIds = new Set<string>();
    for (const set of bank.sets) {
      if (!set.id.startsWith(`${bank.id}-`)) errors.push(`${rel(file)}: set "${set.id}" harus berawalan "${bank.id}-"`);
      if (setIds.has(set.id)) errors.push(`${rel(file)}: set "${set.id}" duplikat`);
      setIds.add(set.id);
      for (const q of set.questions) {
        realQuestions++;
        if (!q.id.startsWith(`${set.id}-`)) errors.push(`${rel(file)}: soal ${q.id} harus berawalan "${set.id}-"`);
        if (q.subtest !== bank.subtest) errors.push(`${rel(file)}: soal ${q.id} bersubtes ${q.subtest}, bank ${bank.subtest}`);
        if (q.source !== bank.source) errors.push(`${rel(file)}: soal ${q.id} harus memakai source "${bank.source}"`);
        if (!q.sourceRef) errors.push(`${rel(file)}: soal ${q.id} belum punya sourceRef (letak soal di sumber)`);
        allQuestions.push({ q, file: rel(file) });
      }
    }
  }

  // 4. Pemeriksaan lintas file
  const known = new Set<string>(subtests.map((s) => s.id));
  for (const { q, file, folderSubtest } of allQuestions) {
    if (ids.has(q.id)) errors.push(`${file}: ID soal "${q.id}" duplikat (juga di ${ids.get(q.id)})`);
    else ids.set(q.id, file);

    if (!known.has(q.subtest)) {
      errors.push(`${file}: soal ${q.id} memakai subtes "${q.subtest}" yang tidak ada di konfigurasi`);
      continue;
    }
    if (folderSubtest && q.subtest !== folderSubtest)
      errors.push(`${file}: soal ${q.id} bersubtes ${q.subtest} tetapi disimpan di folder ${folderSubtest}`);

    const def = subtests.find((s) => s.id === q.subtest)!;
    const topic = def.topics.find((t) => t.slug === q.topic);
    if (!topic) errors.push(`${file}: soal ${q.id} memakai topik "${q.topic}" yang tidak terdaftar di ${q.subtest}`);

    if (q.source && !file.startsWith("asli")) errors.push(`${file}: soal ${q.id} bersumber luar harus disimpan di content/asli`);

    if (q.stimulusId) {
      usedStimuli.add(q.stimulusId);
      const s = stimuli.get(q.stimulusId);
      if (!s) errors.push(`${file}: soal ${q.id} merujuk stimulus "${q.stimulusId}" yang tidak ada`);
      else if (s.subtest !== q.subtest)
        errors.push(`${file}: soal ${q.id} (${q.subtest}) merujuk stimulus ${s.id} milik ${s.subtest}`);
    }

    if ((q.type === "mcq" || q.type === "multi") && q.options && !q.whyWrong)
      warnings.push(`${file}: soal ${q.id} belum punya whyWrong (alasan opsi lain salah)`);
  }

  // Jumlah soal per topik dan sebaran kesulitan (hanya soal latihan, bukan tryout).
  for (const st of subtests) {
    const practice = allQuestions.filter((x) => x.folderSubtest === st.id).map((x) => x.q);
    for (const t of st.topics) {
      const n = practice.filter((q) => q.topic === t.slug).length;
      const hasDoc = fs.existsSync(path.join(root, st.id, t.kind, `${t.slug}.mdx`));
      if ((hasDoc || n > 0) && n < MIN_QUESTIONS_PER_TOPIC)
        warnings.push(`${st.id}/${t.slug}: baru ${n} soal latihan, minimal ${MIN_QUESTIONS_PER_TOPIC}`);
      if (hasDoc === false && n > 0) warnings.push(`${st.id}/${t.slug}: ada soal tetapi materi MDX belum ada`);
    }
    if (practice.length >= 10) {
      const share = (d: number) => practice.filter((q) => q.difficulty === d).length / practice.length;
      const label = { 1: "mudah", 2: "sedang", 3: "sulit" } as const;
      for (const d of [1, 2, 3] as const) {
        const diff = share(d) - DIFFICULTY_TARGET[d];
        if (Math.abs(diff) > 0.1)
          warnings.push(
            `${st.id}: soal ${label[d]} ${Math.round(share(d) * 100)}%, target sekitar ${DIFFICULTY_TARGET[d] * 100}%`,
          );
      }
    }
  }

  for (const id of stimuli.keys())
    if (!usedStimuli.has(id)) warnings.push(`stimulus "${id}" belum dipakai soal mana pun`);

  if (tryouts === 0) warnings.push("Belum ada paket tryout di content/tryout");

  // Folder subtes yang tidak dikenal
  if (fs.existsSync(root)) {
    for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === "stimulus" || entry.name === "tryout" || entry.name === "asli") continue;
      if (!known.has(entry.name))
        errors.push(`folder content/${entry.name} bukan subtes di konfigurasi (${[...known].join(", ")})`);
    }
  } else {
    errors.push(`Folder konten tidak ditemukan: ${root}`);
  }

  return {
    errors,
    warnings,
    stats: { questions: allQuestions.length, stimuli: stimuli.size, tryouts, topicPages, realQuestions },
  };
}

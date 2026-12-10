/**
 * Hitung ulang kunci jawaban soal hitungan dan penalaran analitik.
 * Setiap soal di topik yang ditandai WAJIB di bawah harus punya fungsi cek di scripts/checks/<subtes>.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { SUBTESTS } from "../src/config/subtests";
import { questionFileSchema, realBankSchema, tryoutSchema, type Question } from "../src/lib/schema";
import type { Checks, Expected } from "./checks/types";

const root = path.resolve("content");

/** Topik yang setiap soalnya wajib dihitung ulang. */
function mustCheck(q: Question): boolean {
  if (q.subtest === "pk" || q.subtest === "pm") return true;
  if (q.subtest === "pu") {
    const topic = SUBTESTS.find((s) => s.id === "pu")!.topics.find((t) => t.slug === q.topic);
    return topic?.section === "kuantitatif" || q.topic === "penalaran-analitik";
  }
  return false;
}

function stored(q: Question): Expected | undefined {
  if (q.type === "true-false") return q.statements!.map((s) => s.correct);
  if (q.type === "multi") return [...(q.answer as string[])].sort();
  return q.answer as Expected;
}

function same(a: Expected | undefined, b: Expected): boolean {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
  if (Array.isArray(b) && b.every((x) => typeof x === "string")) b = [...(b as string[])].sort();
  return JSON.stringify(a) === JSON.stringify(b);
}

async function loadChecks(name: string): Promise<Checks> {
  const file = path.join(__dirname, "checks", `${name}.ts`);
  return fs.existsSync(file) ? (await import(file)).checks : {};
}

async function main() {
  const errors: string[] = [];
  let checked = 0;
  const run = (questions: Question[], checks: Checks) => {
    for (const id of Object.keys(checks))
      if (!questions.some((q) => q.id === id)) errors.push(`cek untuk soal ${id} tidak punya soal`);
    for (const q of questions) {
      const fn = checks[q.id];
      if (!fn) {
        if (mustCheck(q)) errors.push(`${q.id}: wajib dihitung ulang tetapi belum ada fungsi cek`);
        continue;
      }
      checked++;
      try {
        const expected = fn();
        if (!same(stored(q), expected))
          errors.push(`${q.id}: kunci ${JSON.stringify(stored(q))}, hasil hitung ${JSON.stringify(expected)}`);
      } catch (e) {
        errors.push(`${q.id}: ${(e as Error).message}`);
      }
    }
  };

  for (const s of SUBTESTS) {
    const dir = path.join(root, s.id, "soal");
    if (!fs.existsSync(dir)) continue;
    const questions = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .flatMap((f) => questionFileSchema.parse(JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))));
    run(questions, await loadChecks(s.id));
  }

  // Paket tryout: semua cek ada di scripts/checks/tryout.ts (ID soal tryout unik di seluruh konten).
  const tryoutDir = path.join(root, "tryout");
  const tryoutQuestions = fs.existsSync(tryoutDir)
    ? fs
        .readdirSync(tryoutDir)
        .filter((f) => f.endsWith(".json"))
        .flatMap((f) =>
          tryoutSchema.parse(JSON.parse(fs.readFileSync(path.join(tryoutDir, f), "utf8"))).subtests.flatMap((b) => b.questions),
        )
    : [];
  run(tryoutQuestions, await loadChecks("tryout"));

  // Bank soal asli (content/asli): semua cek ada di scripts/checks/asli.ts.
  const asliDir = path.join(root, "asli");
  const asliQuestions = fs.existsSync(asliDir)
    ? fs
        .readdirSync(asliDir)
        .filter((f) => f.endsWith(".json"))
        .flatMap((f) =>
          realBankSchema.parse(JSON.parse(fs.readFileSync(path.join(asliDir, f), "utf8"))).sets.flatMap((s) => s.questions),
        )
    : [];
  run(asliQuestions, await loadChecks("asli"));

  for (const e of errors) console.error(`✗  ${e}`);
  if (errors.length) {
    console.error(`Verifikasi GAGAL: ${errors.length} masalah.`);
    process.exit(1);
  }
  console.log(`Verifikasi lolos: ${checked} soal dihitung ulang.`);
}

void main();

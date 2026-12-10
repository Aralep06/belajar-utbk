import path from "node:path";
import { validateContent } from "../src/lib/content/validate";

const root = path.resolve(process.argv[2] ?? "content");
const { errors, warnings, stats } = validateContent(root);

for (const w of warnings) console.warn(`⚠  ${w}`);
for (const e of errors) console.error(`✗  ${e}`);

console.log(
  `\n${stats.questions} soal, ${stats.stimuli} stimulus, ${stats.tryouts} paket tryout, ${stats.topicPages} halaman materi, ${stats.realQuestions} soal asli dari sumber luar.`,
);
if (errors.length) {
  console.error(`Validasi GAGAL: ${errors.length} error, ${warnings.length} peringatan.`);
  process.exit(1);
}
console.log(`Validasi lolos (${warnings.length} peringatan).`);

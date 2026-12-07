import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkTopicBody, validateContent } from "@/lib/content/validate";
import type { SubtestDef } from "@/config/subtests";

// Konfigurasi mini supaya paket tryout di tes cukup kecil.
const MINI: SubtestDef[] = [
  {
    id: "pu", name: "PU", shortName: "PU", group: "TPS", questions: 2, minutes: 2, questionLanguage: "id", skills: [],
    sections: [
      { id: "induktif", title: "I", questions: 1, minutes: 1 },
      { id: "deduktif", title: "D", questions: 1, minutes: 1 },
    ],
    topics: [
      { slug: "pola", title: "Pola", kind: "materi", section: "induktif" },
      { slug: "silogisme", title: "Silogisme", kind: "materi", section: "deduktif" },
      { slug: "negasi", title: "Negasi", kind: "fundamental", section: "deduktif" },
    ],
  },
  {
    id: "lbe", name: "LBE", shortName: "LBE", group: "Literasi", questions: 1, minutes: 1, questionLanguage: "en", skills: [],
    topics: [{ slug: "main-idea", title: "Main idea", kind: "materi" }],
  },
];

const BODY = "## Konsep inti\n\nx\n\n## Contoh soal\n\n<Contoh>a</Contoh>\n<Contoh judul=\"2\">b</Contoh>\n\n## Trik dan jebakan\n\n## Ringkasan\n";

const q = (id: string, subtest: string, topic: string, extra: object = {}) => ({
  id, subtest, topic, difficulty: 1, type: "short", prompt: "?", answer: 1, explanation: ".", ...extra,
});

let dir: string;
function setup(files: Record<string, unknown>) {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "konten-"));
  for (const [rel, data] of Object.entries(files)) {
    const p = path.join(dir, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, typeof data === "string" ? data : JSON.stringify(data));
  }
  return dir;
}
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

const validTryout = {
  id: "paket-01",
  title: "Paket 1",
  subtests: [
    { subtest: "pu", questions: [q("to-pu-1", "pu", "pola"), q("to-pu-2", "pu", "silogisme")] },
    { subtest: "lbe", questions: [q("to-lbe-1", "lbe", "main-idea", { stimulusId: "lbe-teks-1" })] },
  ],
};

describe("validateContent", () => {
  it("lolos untuk konten yang benar", () => {
    const root = setup({
      "pu/soal/silogisme.json": [q("pu-silogisme-001", "pu", "silogisme")],
      "pu/fundamental/negasi.mdx": `---\ntitle: Negasi\ntopic: negasi\nkind: fundamental\n---\n${BODY}`,
      "stimulus/lbe.json": [{ id: "lbe-teks-1", subtest: "lbe", body: "Text" }],
      "tryout/paket-01.json": validTryout,
    });
    const r = validateContent(root, MINI);
    expect(r.errors).toEqual([]);
    expect(r.stats).toEqual({ questions: 4, stimuli: 1, tryouts: 1, topicPages: 1 });
  });

  it("menangkap ID duplikat, topik/stimulus tak terdaftar, dan folder salah", () => {
    const root = setup({
      "pu/soal/a.json": [
        q("dup", "pu", "silogisme"),
        q("dup", "pu", "silogisme"),
        q("x1", "pu", "tidak-ada"),
        q("x2", "pu", "pola", { stimulusId: "hilang" }),
        q("x3", "lbe", "main-idea"),
      ],
      "pu/materi/salah.mdx": "---\ntitle: N\ntopic: negasi\nkind: materi\n---\n",
      "xyz/soal/a.json": [],
    });
    const e = validateContent(root, MINI).errors.join("\n");
    expect(e).toMatch(/"dup" duplikat/);
    expect(e).toMatch(/topik "tidak-ada"/);
    expect(e).toMatch(/stimulus "hilang"/);
    expect(e).toMatch(/disimpan di folder pu/);
    expect(e).toMatch(/berjenis fundamental/);
    expect(e).toMatch(/folder content\/xyz/);
  });

  it("menangkap komposisi tryout yang tidak sesuai konfigurasi", () => {
    const bad = structuredClone(validTryout);
    bad.subtests[0].questions = [q("to-pu-1", "pu", "silogisme"), q("to-pu-2", "pu", "pola")]; // urutan bagian tertukar
    bad.subtests[1].questions = [];
    const root = setup({
      "stimulus/lbe.json": [{ id: "lbe-teks-1", subtest: "lbe", body: "Text" }],
      "tryout/paket-01.json": bad,
    });
    const e = validateContent(root, MINI).errors.join("\n");
    expect(e).toMatch(/bagian induktif memuat soal dari bagian lain/);
    expect(e).toMatch(/lbe berisi 0 soal, konfigurasi meminta 1/);

    const reordered = { ...validTryout, subtests: [...validTryout.subtests].reverse() };
    fs.writeFileSync(path.join(root, "tryout/paket-01.json"), JSON.stringify(reordered));
    expect(validateContent(root, MINI).errors.join("\n")).toMatch(/urutan subtes/);
  });

  it("mewajibkan urutan bagian halaman topik dan minimal dua contoh", () => {
    expect(checkTopicBody("a.mdx", BODY)).toEqual([]);
    const swapped = BODY.replace("## Konsep inti", "## Tmp").replace("## Ringkasan", "## Konsep inti");
    const e = checkTopicBody("a.mdx", swapped.replace(/<Contoh judul="2">b<\/Contoh>/, "")).join("\n");
    expect(e).toMatch(/tidak sesuai urutan/);
    expect(e).toMatch(/tidak ada judul "## Ringkasan"/);
    expect(e).toMatch(/baru 1 <Contoh>/);
  });

  it("melaporkan JSON rusak dan pelanggaran skema", () => {
    const root = setup({ "pu/soal/a.json": "{rusak", "pu/soal/b.json": [{ id: "a" }] });
    const e = validateContent(root, MINI).errors.join("\n");
    expect(e).toMatch(/JSON tidak valid/);
    expect(e).toMatch(/b\.json/);
  });
});

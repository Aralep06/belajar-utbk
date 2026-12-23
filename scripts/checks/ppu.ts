/**
 * Hitung ulang kunci soal bahasa buatan PPU (011–020). `translate` mencoba semua urutan unsur dan semua
 * arti kata yang cocok dengan seluruh data, lalu menerjemahkan sasaran. Bila data masih memungkinkan lebih
 * dari satu terjemahan, soalnya ambigu dan cek gagal.
 */
import type { Checks } from "./types";
import { permutations } from "./types";
import { pickers } from "./helpers";

/** Unsur kalimat → artinya, mis. { pelaku: "juragan", kerja: "kejar" }. */
type Meaning = Record<string, string>;
/** `pola` membedakan susunan (mis. aktif dan pasif); `mark` = posisi kata yang mendapat imbuhan. */
type Datum = { pola?: string; words: string; mark?: number; arti: Meaning };
type Target = { pola?: string; arti: Meaning };
type Hypothesis = { lexicon: Map<string, string>; orders: Map<string, string[]>; carriers: Map<string, string> };

const { pickText } = pickers("ppu");

/** Tambahkan pasangan arti–kata; null bila bertentangan (satu arti satu kata, dan sebaliknya). */
function extend(lexicon: Map<string, string>, pairs: [string, string][]): Map<string, string> | null {
  const next = new Map(lexicon);
  for (const [arti, kata] of pairs) {
    if (next.has(arti) ? next.get(arti) !== kata : [...next.values()].includes(kata)) return null;
    next.set(arti, kata);
  }
  return next;
}

function translate(data: Datum[], target: Target, affix: (word: string) => string = (w) => w): string {
  const polaOf = (d: { pola?: string }) => d.pola ?? "aktif";
  let hypotheses: Hypothesis[] = [{ lexicon: new Map(), orders: new Map(), carriers: new Map() }];
  for (const pola of new Set(data.map(polaOf))) {
    const group = data.filter((d) => polaOf(d) === pola);
    const roles = [...new Set(group.flatMap((d) => Object.keys(d.arti)))];
    const next: Hypothesis[] = [];
    for (const h of hypotheses)
      for (const order of permutations(roles)) {
        let lexicon: Map<string, string> | null = h.lexicon;
        const carriers = new Set<string>();
        for (const d of group) {
          const used = order.filter((r) => r in d.arti);
          const words = d.words.split(" ");
          if (words.length !== used.length) throw new Error(`jumlah kata tidak cocok: ${d.words}`);
          if (d.mark !== undefined) carriers.add(used[d.mark]);
          lexicon = lexicon && extend(lexicon, used.map((r, i) => [d.arti[r], words[i]]));
        }
        if (!lexicon || carriers.size > 1) continue;
        next.push({
          lexicon,
          orders: new Map(h.orders).set(pola, order),
          carriers: carriers.size ? new Map(h.carriers).set(pola, [...carriers][0]) : h.carriers,
        });
      }
    hypotheses = next;
  }
  const results = new Set(
    hypotheses.map((h) =>
      h.orders
        .get(polaOf(target))!
        .filter((r) => r in target.arti)
        .map((r) => {
          const word = h.lexicon.get(target.arti[r]) ?? "?";
          return h.carriers.get(polaOf(target)) === r ? affix(word) : word;
        })
        .join(" "),
    ),
  );
  if (results.size !== 1) throw new Error(`terjemahan tidak tunggal: ${[...results].join(" | ") || "(tidak ada)"}`);
  return [...results][0];
}

const svo = (pelaku: string, kerja: string, objek: string): Meaning => ({ pelaku, kerja, objek });

export const checks: Checks = {
  "ppu-bahasa-buatan-011": () =>
    pickText(
      "ppu-bahasa-buatan-011",
      translate(
        [
          { words: "zuma keplo", arti: { benda: "abang", sifat: "ganteng" } },
          { words: "zuma wirat", arti: { benda: "abang", sifat: "galau" } },
          { words: "tolu wirat", arti: { benda: "satpam", sifat: "galau" } },
        ],
        { arti: { benda: "satpam", sifat: "ganteng" } },
      ),
    ),
  "ppu-bahasa-buatan-012": () => {
    const data = [
      { words: "faro dusi", arti: { kerja: "menatap", objek: "galon" } },
      { words: "faro meku", arti: { kerja: "menatap", objek: "lele" } },
      { words: "hilo meku", arti: { kerja: "memeluk", objek: "lele" } },
    ];
    const hits = ["menatap", "memeluk"]
      .flatMap((kerja) => ["galon", "lele"].map((objek) => ({ kerja, objek })))
      .filter((arti) => translate(data, { arti }) === "hilo dusi");
    if (hits.length !== 1) throw new Error("arti tidak tunggal");
    return pickText("ppu-bahasa-buatan-012", `${hits[0].kerja} ${hits[0].objek}`);
  },
  "ppu-bahasa-buatan-013": () => {
    const very = (w: string) => w.match(/^[^aiueo]*[aiueo]/)![0] + w;
    if (very("sopi") !== "sosopi" || very("gimu") !== "gigimu") throw new Error("aturan tidak cocok dengan data");
    return pickText("ppu-bahasa-buatan-013", very("kelat"));
  },
  "ppu-bahasa-buatan-014": () =>
    pickText(
      "ppu-bahasa-buatan-014",
      translate(
        [
          { words: "tarok velu nisa", arti: svo("juragan", "memeluk", "galon") },
          { words: "tarok velu mopa", arti: svo("juragan", "menangisi", "galon") },
          { words: "hedi velu mopa", arti: svo("satpam", "menangisi", "galon") },
          { words: "hedi sumi nisa", arti: svo("satpam", "memeluk", "lele") },
        ],
        { arti: svo("juragan", "menangisi", "lele") },
      ),
    ),
  "ppu-bahasa-buatan-015": () =>
    pickText(
      "ppu-bahasa-buatan-015",
      translate(
        [
          { words: "keno pilu bara", arti: svo("juragan", "kejar", "satpam") },
          { words: "keno bara pilu", arti: svo("satpam", "kejar", "juragan") },
          { words: "soga pilu remi", arti: svo("juragan", "rindu", "kucing") },
          { pola: "pasif", words: "remi soga pilu", mark: 1, arti: svo("juragan", "rindu", "kucing") },
        ],
        { pola: "pasif", arti: svo("juragan", "kejar", "satpam") },
        (w) => `${w}ta`,
      ),
    ),
  "ppu-bahasa-buatan-016": () => {
    const s = (pelaku: string, waktu: string, kegiatan: string): Meaning => ({ pelaku, waktu, kegiatan });
    const data = [
      { words: "yuno paro dimel", arti: s("abang", "sudah", "menangis") },
      { words: "yuno keti dimel", arti: s("abang", "belum", "menangis") },
      { words: "mako paro dimel", arti: s("kamu", "sudah", "menangis") },
      { words: "mako keti rolas", arti: s("kamu", "belum", "minta maaf") },
    ];
    return [
      translate(data, { arti: s("kamu", "sudah", "minta maaf") }) === "mako paro rolas",
      translate(data, { arti: s("kamu", "belum", "minta maaf") }) === "mako keti dimel",
      translate(data, { arti: s("abang", "belum", "minta maaf") }) === "yuno keti rolas",
    ];
  },
  "ppu-bahasa-buatan-017": () =>
    pickText(
      "ppu-bahasa-buatan-017",
      translate(
        [
          { words: "sibor", arti: { benda: "kucing" } },
          { words: "vota sibor", arti: { benda: "kucing", sifat: "dramatis" } },
          { words: "vota penuk", arti: { benda: "satpam", sifat: "dramatis" } },
        ],
        { arti: { benda: "satpam", sifat: "dramatis" } },
      ).replace(/\S+$/, (benda) => `ka${benda}i`),
    ),
  "ppu-bahasa-buatan-018": () =>
    pickText(
      "ppu-bahasa-buatan-018",
      translate(
        [
          { words: "wulo drepa", arti: { milik: "sandal", pemilik: "satpam" } },
          { words: "wulo niska", arti: { milik: "kunci", pemilik: "satpam" } },
          { words: "tormi drepa", arti: { milik: "sandal", pemilik: "juragan" } },
        ],
        { arti: { milik: "satpam", pemilik: "juragan" } },
      ),
    ),
  "ppu-bahasa-buatan-019": () =>
    pickText(
      "ppu-bahasa-buatan-019",
      translate(
        [
          { words: "lirana devo tugal", arti: svo("abang", "tunggu", "juragan") },
          { words: "pusak lirana higor", arti: svo("juragan", "tampar", "meja") },
          { pola: "pasif", words: "lirana tugal devo", mark: 1, arti: svo("juragan", "tunggu", "abang") },
        ],
        { pola: "pasif", arti: svo("abang", "tampar", "meja") },
        (w) => w.replace(/^([^aiueo]*[aiueo])/, "$1pi"),
      ),
    ),
  "ppu-bahasa-buatan-020": () => {
    // awalan ra- (sudah) dan akhiran -ne (tidak) dilepas dari kata kerja sebelum arti kata dicari
    const data = [
      { words: "pimat golu sendar", arti: svo("satpam", "memaafkan", "mantan") },
      { words: "zuke sendar golu", arti: svo("mantan", "melupakan", "satpam") },
      { words: "zuke luri golu", arti: svo("mantan", "melupakan", "utang") },
    ];
    const say = (pelaku: string, aspek: "" | "sudah" | "tidak", kerja: string, objek: string) =>
      translate(data, { arti: svo(pelaku, kerja, objek) }).replace(
        /^\S+/,
        (v) => (aspek === "sudah" ? "ra" : "") + v + (aspek === "tidak" ? "ne" : ""),
      );
    const claims: Record<string, boolean> = {
      A: say("mantan", "tidak", "memaafkan", "utang") === "pimatne luri golu",
      B: say("satpam", "sudah", "melupakan", "mantan") === "razuke golu sendar",
      C: say("utang", "", "melupakan", "satpam") === "zuke luri sendar",
      D: say("mantan", "tidak", "memaafkan", "satpam") === "rapimat sendar golu",
      E: say("satpam", "tidak", "melupakan", "mantan") === "zukene golu sendar",
    };
    return Object.keys(claims).filter((k) => claims[k]);
  },
};

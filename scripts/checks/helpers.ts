/**
 * Alat bantu bersama untuk fungsi cek hitung ulang (PK, PM).
 * `pickers(subtest)` membaca opsi dari file soal supaya cek mencocokkan nilai hasil hitung dengan opsinya.
 */
import fs from "node:fs";
import path from "node:path";
import { parseOption } from "./types";

export function pickers(subtest: string) {
  const dir = path.resolve(`content/${subtest}/soal`);
  const options: Record<string, { key: string; text: string }[]> = {};
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")))
      for (const q of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) if (q.options) options[q.id] = q.options;
  // soal paket tryout juga bisa dicek dengan alat yang sama
  const tryoutDir = path.resolve("content/tryout");
  if (fs.existsSync(tryoutDir))
    for (const f of fs.readdirSync(tryoutDir).filter((f) => f.endsWith(".json")))
      for (const b of JSON.parse(fs.readFileSync(path.join(tryoutDir, f), "utf8")).subtests)
        for (const q of b.questions) if (q.options && q.subtest === subtest) options[q.id] = q.options;
  // bank soal asli dari sumber luar
  const asliDir = path.resolve("content/asli");
  if (fs.existsSync(asliDir))
    for (const f of fs.readdirSync(asliDir).filter((f) => f.endsWith(".json"))) {
      const bank = JSON.parse(fs.readFileSync(path.join(asliDir, f), "utf8"));
      if (bank.subtest !== subtest) continue;
      for (const set of bank.sets) for (const q of set.questions) if (q.options) options[q.id] = q.options;
    }
  /** Huruf opsi bernilai `value`; harus tepat satu. */
  const pick = (id: string, value: number): string => {
    const hits = (options[id] ?? []).filter((o) => Math.abs(parseOption(o.text) - value) < 1e-6);
    if (hits.length !== 1) throw new Error(`nilai ${value} cocok dengan ${hits.length} opsi`);
    return hits[0].key;
  };
  /** Huruf opsi yang teksnya persis `text`. */
  const pickText = (id: string, text: string): string => {
    const hits = (options[id] ?? []).filter((o) => o.text === text);
    if (hits.length !== 1) throw new Error(`teks "${text}" cocok dengan ${hits.length} opsi`);
    return hits[0].key;
  };
  /** Teks opsi berhuruf `key`. */
  const textOf = (id: string, key: string): string => {
    const o = (options[id] ?? []).find((x) => x.key === key);
    if (!o) throw new Error(`opsi ${key} tidak ada`);
    return o.text;
  };
  const PQ = { ">": "$P > Q$", "<": "$P < Q$", "=": "$P = Q$", "?": "Hubungan $P$ dan $Q$ tidak dapat ditentukan" };
  /** Bandingkan P dan Q pada semua kasus yang mungkin. */
  const compare = (id: string, cases: [number, number][]): string => {
    const rel = new Set(cases.map(([p, q]) => (Math.abs(p - q) < 1e-9 ? "=" : p > q ? ">" : "<")));
    return pickText(id, PQ[rel.size === 1 ? ([...rel][0] as "=") : "?"]);
  };
  return { pick, pickText, compare, textOf };
}
/**
 * Kecukupan data dengan brute force: `domain` semua kemungkinan, `s1`/`s2` pernyataan,
 * `ask` nilai yang ditanya. Cukup = semua kandidat yang lolos memberi jawaban yang sama.
 */
export function sufficiency<T>(domain: T[], s1: (x: T) => boolean, s2: (x: T) => boolean, ask: (x: T) => unknown): string {
  const enough = (f: (x: T) => boolean) => {
    const vals = new Set(domain.filter(f).map((x) => JSON.stringify(ask(x))));
    if (vals.size === 0) throw new Error("tidak ada kandidat");
    return vals.size === 1;
  };
  const a = enough(s1), b = enough(s2), both = enough((x) => s1(x) && s2(x));
  return a && b ? "D" : a ? "A" : b ? "B" : both ? "C" : "E";
}
export const range = (lo: number, hi: number, step = 1) => Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const mean = (a: number[]) => sum(a) / a.length;
export const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
export const nPr = (n: number, r: number) => range(n - r + 1, n).reduce((p, k) => p * k, 1);
/** Kombinasi dihitung bertahap supaya tetap bilangan bulat untuk n besar. */
export const nCr = (n: number, r: number) => range(1, r).reduce((c, k) => (c * (n - r + k)) / k, 1);
/** Akar real persamaan kuadrat ax^2 + bx + c = 0. */
export const roots = (a: number, b: number, c: number) => {
  const D = b * b - 4 * a * c;
  return D < 0 ? [] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
};
/** Satu-satunya anggota yang memenuhi syarat. */
export function findOne<T>(xs: T[], ok: (x: T) => boolean): T {
  const hits = xs.filter(ok);
  if (hits.length !== 1) throw new Error(`ditemukan ${hits.length} solusi`);
  return hits[0];
}
/** Selesaikan a1 x + b1 y = c1, a2 x + b2 y = c2 (aturan Cramer). */
export function solve2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): [number, number] {
  const d = a1 * b2 - a2 * b1;
  return [(c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d];
}
export const round6 = (x: number) => Math.round(x * 1e6) / 1e6;


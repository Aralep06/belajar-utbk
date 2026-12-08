/**
 * Hitung ulang kunci soal PK. Setiap fungsi menghitung dari data soal, bukan menyalin kunci.
 * `pick` mencari opsi yang nilainya sama dengan hasil hitung (dibaca dari file soal).
 */
import fs from "node:fs";
import path from "node:path";
import { parseOption, permutations, type Checks } from "./types";

const dir = path.resolve("content/pk/soal");
const options: Record<string, { key: string; text: string }[]> = {};
if (fs.existsSync(dir))
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json")))
    for (const q of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) if (q.options) options[q.id] = q.options;

/** Huruf opsi bernilai `value`; harus tepat satu. */
function pick(id: string, value: number): string {
  const hits = (options[id] ?? []).filter((o) => Math.abs(parseOption(o.text) - value) < 1e-6);
  if (hits.length !== 1) throw new Error(`nilai ${value} cocok dengan ${hits.length} opsi`);
  return hits[0].key;
}
/** Huruf opsi yang teksnya persis `text`. */
function pickText(id: string, text: string): string {
  const hits = (options[id] ?? []).filter((o) => o.text === text);
  if (hits.length !== 1) throw new Error(`teks "${text}" cocok dengan ${hits.length} opsi`);
  return hits[0].key;
}
const PQ = { ">": "$P > Q$", "<": "$P < Q$", "=": "$P = Q$", "?": "Hubungan $P$ dan $Q$ tidak dapat ditentukan" };
/** Bandingkan P dan Q pada semua kasus yang mungkin. */
function compare(id: string, cases: [number, number][]): string {
  const rel = new Set(cases.map(([p, q]) => (Math.abs(p - q) < 1e-9 ? "=" : p > q ? ">" : "<")));
  return pickText(id, PQ[rel.size === 1 ? ([...rel][0] as "=") : "?"]);
}
/**
 * Kecukupan data dengan brute force: `domain` semua kemungkinan, `s1`/`s2` pernyataan,
 * `ask` nilai yang ditanya. Cukup = semua kandidat yang lolos memberi jawaban yang sama.
 */
function sufficiency<T>(domain: T[], s1: (x: T) => boolean, s2: (x: T) => boolean, ask: (x: T) => unknown): string {
  const enough = (f: (x: T) => boolean) => {
    const vals = new Set(domain.filter(f).map((x) => JSON.stringify(ask(x))));
    if (vals.size === 0) throw new Error("tidak ada kandidat");
    return vals.size === 1;
  };
  const a = enough(s1), b = enough(s2), both = enough((x) => s1(x) && s2(x));
  return a && b ? "D" : a ? "A" : b ? "B" : both ? "C" : "E";
}
const range = (lo: number, hi: number, step = 1) => Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const mean = (a: number[]) => sum(a) / a.length;
const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const nPr = (n: number, r: number) => fact(n) / fact(n - r);
const nCr = (n: number, r: number) => fact(n) / (fact(r) * fact(n - r));
/** Akar real persamaan kuadrat ax^2 + bx + c = 0. */
const roots = (a: number, b: number, c: number) => {
  const D = b * b - 4 * a * c;
  return D < 0 ? [] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
};
/** Satu-satunya anggota yang memenuhi syarat. */
function findOne<T>(xs: T[], ok: (x: T) => boolean): T {
  const hits = xs.filter(ok);
  if (hits.length !== 1) throw new Error(`ditemukan ${hits.length} solusi`);
  return hits[0];
}
/** Selesaikan a1 x + b1 y = c1, a2 x + b2 y = c2 (aturan Cramer). */
function solve2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): [number, number] {
  const d = a1 * b2 - a2 * b1;
  return [(c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d];
}
const round6 = (x: number) => Math.round(x * 1e6) / 1e6;
void findOne; void round6; void pickText; void pick; void gcd; void fact;
void permutations; void lcm; void median; void nPr; void nCr; void roots; void range; void sufficiency; void compare; void mean;

export const checks: Checks = {
  // operasi-bilangan
  "pk-operasi-bilangan-001": () => pick("pk-operasi-bilangan-001", 3/4 + 2/3 - 1/6),
  "pk-operasi-bilangan-002": () => 0.25 * 480 + 0.4 * 150,
  "pk-operasi-bilangan-003": () => pickText("pk-operasi-bilangan-003", ([["62%", 0.62], ["$\\frac{5}{8}$", 5 / 8], ["0,65", 0.65], ["$\\frac{2}{3}$", 2 / 3]] as [string, number][]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).join("; ")),
  "pk-operasi-bilangan-004": () => pick("pk-operasi-bilangan-004", 250000 * 1.2 * 0.8),
  "pk-operasi-bilangan-005": () => pick("pk-operasi-bilangan-005", -12 + (18 / -3) * 2 - -5),
  "pk-operasi-bilangan-006": () => 0.125 * 64 + 1.5 / 0.25,
  "pk-operasi-bilangan-007": () => pick("pk-operasi-bilangan-007", (5 / 2) * (8 / 5) - 3 / 4 / (1 / 2)),
  "pk-operasi-bilangan-008": () => [Math.abs(0.3 * 0.3 - 0.9) < 1e-9, Math.abs((2 / 5) * 100 - 40) < 1e-9, 1 / 3 > 0.33, (-2) ** 3 === 8],
  "pk-operasi-bilangan-009": () => pick("pk-operasi-bilangan-009", 165000 / (0.75 * 1.1)),
  "pk-operasi-bilangan-010": () => sum(range(-3, 6)),
  // pangkat-akar
  "pk-pangkat-akar-001": () => pick("pk-pangkat-akar-001", (2 ** 3 * 2 ** 4) / 2 ** 5),
  "pk-pangkat-akar-002": () => pick("pk-pangkat-akar-002", Math.sqrt(48) + Math.sqrt(27) - Math.sqrt(12)),
  "pk-pangkat-akar-003": () => (-3) ** 2 + 3 ** -1 * 6,
  "pk-pangkat-akar-004": () => { const ea = 3 * 2 - 2, eb = -2 * 2 - -5; return pickText("pk-pangkat-akar-004", `$a^${ea} b${eb === 1 ? "" : `^${eb}`}$`); },
  "pk-pangkat-akar-005": () => pick("pk-pangkat-akar-005", 27 ** (2 / 3) + 16 ** (3 / 4) - 8 ** (1 / 3)),
  "pk-pangkat-akar-006": () => 2 ** findOne(range(-10, 10), (x) => 3 ** (x + 1) === 81),
  "pk-pangkat-akar-007": () => pick("pk-pangkat-akar-007", 6 / (3 - Math.sqrt(3))),
  "pk-pangkat-akar-008": () => ["A", "B", "C", "D", "E"].filter((_, i) => Math.abs([2 ** 4, 64 ** (2 / 3), (-2) ** 4, -(4 ** 2), 32 ** (1 / 2)][i] - 16) < 1e-9),
  "pk-pangkat-akar-009": () => { const a = Math.log2(3), b = Math.log(4) / Math.log(3); return pick("pk-pangkat-akar-009", 2 ** (a * b)); },
  "pk-pangkat-akar-010": () => findOne(range(-10, 10), (x) => 4 ** x === 8 ** (x - 1)),
  // fpb-kpk
  "pk-fpb-kpk-001": () => pick("pk-fpb-kpk-001", gcd(36, 60)),
  "pk-fpb-kpk-002": () => pick("pk-fpb-kpk-002", lcm(lcm(8, 12), 18)),
  "pk-fpb-kpk-003": () => lcm(6, 10),
  "pk-fpb-kpk-004": () => pick("pk-fpb-kpk-004", 72 / gcd(gcd(48, 72), 60)),
  "pk-fpb-kpk-005": () => { const m = 6 * 60 + 2 * lcm(15, 20); return pickText("pk-fpb-kpk-005", `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}`); },
  "pk-fpb-kpk-006": () => gcd(2 ** 3 * 3 ** 2 * 5, 2 ** 2 * 3 ** 4 * 7),
  "pk-fpb-kpk-007": () => pick("pk-fpb-kpk-007", findOne(range(1, 200), (b) => gcd(18, b) === 6 && lcm(18, b) === 72)),
  "pk-fpb-kpk-008": () => [gcd(14, 21) === 7, lcm(4, 6) === 24, [[2, 3], [5, 7], [11, 13], [3, 17]].every(([a, b]) => gcd(a, b) === 1), lcm(4, 6) === 4 * 6],
  "pk-fpb-kpk-009": () => pick("pk-fpb-kpk-009", lcm(lcm(4, 6), 9) / 4),
  "pk-fpb-kpk-010": () => range(101, 400).find((n) => n % 4 === 3 && n % 6 === 3 && n % 10 === 3)!,
  // perbandingan
  "pk-perbandingan-001": () => pick("pk-perbandingan-001", (5 / (3 + 5)) * 240000),
  "pk-perbandingan-002": () => (56000 / 4) * 7,
  "pk-perbandingan-003": () => pick("pk-perbandingan-003", (12 * 15) / 20),
  "pk-perbandingan-004": () => pick("pk-perbandingan-004", (6 * 250000) / 100000),
  "pk-perbandingan-005": () => pick("pk-perbandingan-005", (3 - (60 * 3) / 90) * 60),
  "pk-perbandingan-006": () => { const a = 2 * 4, b = 3 * 4, c = 5 * 3, g = gcd(gcd(a, b), c); return pickText("pk-perbandingan-006", `${a / g} : ${b / g} : ${c / g}`); },
  "pk-perbandingan-007": () => (40 * (21 - 6)) / (40 + 20),
  "pk-perbandingan-008": () => [[1, 2, 3].every((n) => (2500 * n) / n === 2500), 60 / 3 === 90 / 2, (12500 / 5) * 8 === 20000, (6 * 10) / 12 === 20],
  "pk-perbandingan-009": () => pick("pk-perbandingan-009", 5 * findOne(range(1, 30), (k) => 5 * k - 4 === 3 * (3 * k - 4))),
  "pk-perbandingan-010": () => round6((1 - 4 * (1 / 12 + 1 / 18)) * 18),
  // aljabar-dasar
  "pk-aljabar-dasar-001": () => { const r = roots(1, -5, 6); return pickText("pk-aljabar-dasar-001", `$(x - ${r[0]})(x - ${r[1]})$`); },
  "pk-aljabar-dasar-002": () => { const a = 3, b = -2; return 2 * a ** 2 - a * b + b ** 3; },
  "pk-aljabar-dasar-003": () => { const cx = 3 * 2 - 2 * 1, c0 = 3 * -4 - 2 * -5; return pickText("pk-aljabar-dasar-003", `$${cx}x ${c0 < 0 ? "-" : "+"} ${Math.abs(c0)}$`); },
  "pk-aljabar-dasar-004": () => { const x = (10 + 2) / 2, y = (10 - 2) / 6; return pick("pk-aljabar-dasar-004", x ** 2 - 9 * y ** 2); },
  "pk-aljabar-dasar-005": () => { const ok = [0, 1, 5, 7, -1].every((x) => Math.abs((x * x - 4) / (x * x + x - 6) - (x + 2) / (x + 3)) < 1e-9); if (!ok) throw new Error("tidak setara"); return pickText("pk-aljabar-dasar-005", "$\\frac{x+2}{x+3}$"); },
  "pk-aljabar-dasar-006": () => { const x = roots(1, -5, 1)[1]; return round6(x * x + 1 / (x * x)); },
  "pk-aljabar-dasar-007": () => { const q = 3, p = 2 * q - 1; return pick("pk-aljabar-dasar-007", (p ** 2 - q ** 2) / (p - q)); },
  "pk-aljabar-dasar-008": () => (() => { const f = (x: number) => x ** 3 - 4 * x; const lin = [0, 2, -2, 4].map((r) => f(r) === 0); /* x^3 - 4x = x(x^2 + 4) - 8x: sisa -8x tidak nol */ const e = [1, 2, 3].every((x) => f(x) - x * (x * x + 4) === 0); return ["A", "B", "C", "D", "E"].filter((_, i) => [...lin, e][i]); })(),
  "pk-aljabar-dasar-009": () => { const b = roots(1, 3, -10)[1], a = b + 3; return pick("pk-aljabar-dasar-009", a ** 3 - b ** 3); },
  "pk-aljabar-dasar-010": () => 2023 ** 2 - 2022 * 2024,
  // persamaan-linear
  "pk-persamaan-linear-001": () => pick("pk-persamaan-linear-001", findOne(range(-50, 50), (x) => 3 * x - 7 === 2 * x + 5)),
  "pk-persamaan-linear-002": () => solve2(2, 3, 21000, 1, 3, 15000)[0],
  "pk-persamaan-linear-003": () => pick("pk-persamaan-linear-003", Math.max(...range(-50, 50).filter((x) => 5 - 2 * x > -9))),
  "pk-persamaan-linear-004": () => { const [x, y] = solve2(2, 1, 7, 1, -1, 2); return pick("pk-persamaan-linear-004", 3 * x - 2 * y); },
  "pk-persamaan-linear-005": () => solve2(1, 1, 120, 50000, 30000, 4800000)[1],
  "pk-persamaan-linear-006": () => { const lo = (-3 + 1) / 2, hi = (7 + 1) / 2; return pickText("pk-persamaan-linear-006", `$${lo} \\le x < ${hi}$`); },
  "pk-persamaan-linear-007": () => { const k = findOne(range(1, 60), (k) => 3 * k + 10 === 2 * (k + 10)); return pick("pk-persamaan-linear-007", k + 3 * k); },
  "pk-persamaan-linear-008": () => { const [x, y] = solve2(2, 3, 12, 1, -1, 1); return [x === 3, x + y === 5, y > x, 2 * 0 + 3 * 4 === 12]; },
  "pk-persamaan-linear-009": () => { const [a, b] = solve2(1, 1, 40, 500, 1000, 27500); return pick("pk-persamaan-linear-009", a - b); },
  "pk-persamaan-linear-010": () => { const s = (13 + 17 + 16) / 2; return (s - 17) * (s - 13); },
  // persamaan-kuadrat
  "pk-persamaan-kuadrat-001": () => { const r = roots(1, -7, 12); return pickText("pk-persamaan-kuadrat-001", `${r[0]} dan ${r[1]}`); },
  "pk-persamaan-kuadrat-002": () => sum(roots(1, -5, -14)),
  "pk-persamaan-kuadrat-003": () => pick("pk-persamaan-kuadrat-003", (-3) ** 2 - 4 * 2 * -5),
  "pk-persamaan-kuadrat-004": () => { const r = roots(2, 5, -3); return pick("pk-persamaan-kuadrat-004", r[1] - r[0]); },
  "pk-persamaan-kuadrat-005": () => { const [a, b] = roots(1, -4, 1); return pick("pk-persamaan-kuadrat-005", a * a + b * b); },
  "pk-persamaan-kuadrat-006": () => findOne(range(-50, 50), (m) => 6 ** 2 - 4 * m === 0),
  "pk-persamaan-kuadrat-007": () => { const s = 2 + -5, p = 2 * -5; return pickText("pk-persamaan-kuadrat-007", `$x^2 ${-s >= 0 ? "+" : "-"} ${Math.abs(s)}x ${p >= 0 ? "+" : "-"} ${Math.abs(p)} = 0$`); },
  "pk-persamaan-kuadrat-008": () => ["A", "B", "C", "D", "E"].filter((_, i) => { const [a, b, c] = [[1, -4, 3], [1, 2, 5], [2, -1, -1], [1, -6, 9], [-1, 3, 4]][i]; return b * b - 4 * a * c > 0; }),
  "pk-persamaan-kuadrat-009": () => { const l = findOne(range(1, 50), (l) => l * (l + 4) === 96); return pick("pk-persamaan-kuadrat-009", 2 * (l + l + 4)); },
  "pk-persamaan-kuadrat-010": () => { const [a, b] = roots(1, -3, -2); return round6((a + 2) * (b + 2)); },
  // fungsi-garis
  "pk-fungsi-garis-001": () => pick("pk-fungsi-garis-001", 3 * 4 - 5),
  "pk-fungsi-garis-002": () => pick("pk-fungsi-garis-002", (11 - 2) / (4 - 1)),
  "pk-fungsi-garis-003": () => -4 / -2,
  "pk-fungsi-garis-004": () => { const c = -1 - 3 * 2; return pickText("pk-fungsi-garis-004", `$y = 3x ${c < 0 ? "-" : "+"} ${Math.abs(c)}$`); },
  "pk-fungsi-garis-005": () => { const f = (x: number) => 2 * x + 1, g = (x: number) => x * x - 3; return pick("pk-fungsi-garis-005", g(f(2))); },
  "pk-fungsi-garis-006": () => { const m = -1 / 2; return 3 - m * 4; },
  "pk-fungsi-garis-007": () => { const m = (11 - 5) / (3 - 1), c = 5 - m * 1; return pick("pk-fungsi-garis-007", m * 10 + c); },
  "pk-fungsi-garis-008": () => { const f = (x: number) => -2 * x + 6, m = f(1) - f(0); return [f(3) === 0, m === 2, f(-1) === 8, m > 0]; },
  "pk-fungsi-garis-009": () => { const [x, y] = solve2(2, 1, 8, 1, -1, 1); return pick("pk-fungsi-garis-009", Math.hypot(x, y)); },
  "pk-fungsi-garis-010": () => findOne(range(-50, 50).filter((x) => x !== 1), (x) => (2 * x + 4) / (x - 1) === 3),
  // barisan-deret
  "pk-barisan-deret-001": () => pick("pk-barisan-deret-001", 5 + (10 - 1) * (8 - 5)),
  "pk-barisan-deret-002": () => sum(range(1, 20).map((n) => 2 * n)),
  "pk-barisan-deret-003": () => pick("pk-barisan-deret-003", 3 * 2 ** 5),
  "pk-barisan-deret-004": () => { const b = (27 - 11) / 4, a = 11 - 2 * b; return pick("pk-barisan-deret-004", a + 14 * b); },
  "pk-barisan-deret-005": () => sum(range(0, 11).map((i) => 50000 + 10000 * i)),
  "pk-barisan-deret-006": () => { const r = Math.cbrt(48 / 6), a = 6 / r; return pick("pk-barisan-deret-006", a * r ** 6); },
  "pk-barisan-deret-007": () => pick("pk-barisan-deret-007", 12 / (1 - 6 / 12)),
  "pk-barisan-deret-008": () => { const u = (n: number) => 7 + (n - 1) * 4; return [u(2) - u(1) === 4, u(20) === 83, range(1, 100).some((n) => u(n) === 100), sum(range(1, 5).map(u)) === 75]; },
  "pk-barisan-deret-009": () => { const b = (48 - 3) / 5; return pick("pk-barisan-deret-009", sum(range(0, 5).map((i) => 3 + i * b))); },
  "pk-barisan-deret-010": () => round6(10 + (2 * (10 * 0.75)) / (1 - 0.75)),
  // geometri-bidang
  "pk-geometri-bidang-001": () => pick("pk-geometri-bidang-001", ((8 + 14) / 2) * 6),
  "pk-geometri-bidang-002": () => 2 * (22 / 7) * 14,
  "pk-geometri-bidang-003": () => pick("pk-geometri-bidang-003", Math.hypot(9, 12)),
  "pk-geometri-bidang-004": () => pick("pk-geometri-bidang-004", ((6 - 2) * 180) / 6),
  "pk-geometri-bidang-005": () => 14 ** 2 - (22 / 7) * 7 ** 2,
  "pk-geometri-bidang-006": () => pick("pk-geometri-bidang-006", (9 / 6) * (6 + 8 + 10)),
  "pk-geometri-bidang-007": () => pick("pk-geometri-bidang-007", (60 / 360) * 2 * (22 / 7) * 21),
  "pk-geometri-bidang-008": () => [Math.hypot(12, 5) === 13, 12 * 5 === 60, 2 * (12 + 5) === 30, (24 * 10) / (12 * 5) === 2],
  "pk-geometri-bidang-009": () => { const s = (13 + 14 + 15) / 2; return pick("pk-geometri-bidang-009", Math.sqrt(s * (s - 13) * (s - 14) * (s - 15))); },
  "pk-geometri-bidang-010": () => (20 + 2 * 2) * (12 + 2 * 2) - 20 * 12,
  // geometri-ruang-koordinat
  "pk-geometri-ruang-koordinat-001": () => pick("pk-geometri-ruang-koordinat-001", 8 * 5 * 3),
  "pk-geometri-ruang-koordinat-002": () => Math.hypot(7 - 1, 10 - 2),
  "pk-geometri-ruang-koordinat-003": () => pickText("pk-geometri-ruang-koordinat-003", `$(${(-2 + 6) / 2}, ${(5 + -1) / 2})$`),
  "pk-geometri-ruang-koordinat-004": () => pick("pk-geometri-ruang-koordinat-004", (22 / 7) * 7 ** 2 * 10),
  "pk-geometri-ruang-koordinat-005": () => 6 * Math.round(Math.cbrt(64)) ** 2,
  "pk-geometri-ruang-koordinat-006": () => pick("pk-geometri-ruang-koordinat-006", Math.PI * 6 * Math.hypot(6, 8)),
  "pk-geometri-ruang-koordinat-007": () => pick("pk-geometri-ruang-koordinat-007", (4 / 3) * Math.PI * 3 ** 3),
  "pk-geometri-ruang-koordinat-008": () => { const [x, y] = [3, -4]; return [x > 0 && y < 0, Math.hypot(x, y) === 5, -x === 3 && y === 4, y === x - 7]; },
  "pk-geometri-ruang-koordinat-009": () => pick("pk-geometri-ruang-koordinat-009", 30 ** 3 / (45 * 40)),
  "pk-geometri-ruang-koordinat-010": () => Math.hypot(12, 4, 3),
  // statistika
  "pk-statistika-001": () => pick("pk-statistika-001", mean([7, 8, 6, 9, 10, 8])),
  "pk-statistika-002": () => median([5, 9, 3, 7, 8, 4, 6]),
  "pk-statistika-003": () => { const d = [4, 5, 5, 6, 7, 7, 7, 8], c = (v: number) => d.filter((x) => x === v).length; return pick("pk-statistika-003", d.reduce((m, v) => (c(v) > c(m) ? v : m))); },
  "pk-statistika-004": () => pick("pk-statistika-004", (30 * 72 + 5 * 86) / 35),
  "pk-statistika-005": () => Math.max(12, 7, 19, 3, 15) - Math.min(12, 7, 19, 3, 15),
  "pk-statistika-006": () => pick("pk-statistika-006", 5 * 12 - 4 * 11),
  "pk-statistika-007": () => { const x = [5, 6, 7, 8, 9], f = [2, 4, 7, 5, 2]; return pick("pk-statistika-007", sum(x.map((v, i) => v * f[i])) / sum(f)); },
  "pk-statistika-008": () => { const d = [2, 4, 4, 5, 10]; return [mean(d) === 5, median(d) === 4, d.filter((x) => x === 4).length === 2, mean([2, 4, 4, 5, 5]) === mean(d)]; },
  "pk-statistika-009": () => { let best = 0; for (const a of range(1, 40)) for (const b of range(a + 1, 40)) for (const c of range(b + 1, 40)) { const d = 40 - a - b - c; if (d > c && b + c === 18) best = Math.max(best, d); } return pick("pk-statistika-009", best); },
  "pk-statistika-010": () => { const d = [2, 4, 6, 8, 10], m = mean(d); return mean(d.map((x) => (x - m) ** 2)); },
  // kaidah-pencacahan
  "pk-kaidah-pencacahan-001": () => pick("pk-kaidah-pencacahan-001", 3 * 4),
  "pk-kaidah-pencacahan-002": () => nPr(5, 3),
  "pk-kaidah-pencacahan-003": () => pick("pk-kaidah-pencacahan-003", nPr(5, 2)),
  "pk-kaidah-pencacahan-004": () => pick("pk-kaidah-pencacahan-004", nCr(8, 3)),
  "pk-kaidah-pencacahan-005": () => fact(5) / (fact(3) * fact(2)),
  "pk-kaidah-pencacahan-006": () => pick("pk-kaidah-pencacahan-006", permutations([1, 2, 3, 4, 5, 6]).map((p) => p.slice(0, 3).join("")).filter((s, i, a) => a.indexOf(s) === i && Number(s) % 2 === 0).length),
  "pk-kaidah-pencacahan-007": () => pick("pk-kaidah-pencacahan-007", fact(6 - 1)),
  "pk-kaidah-pencacahan-008": () => [nCr(10, 3) === nCr(10, 7), nPr(5, 2) === 10, fact(0) === 1, nCr(6, 2) === 15],
  "pk-kaidah-pencacahan-009": () => { const people = ["P", "P", "P", "P", "P", "W", "W", "W", "W"]; let n = 0; for (let m = 0; m < 1 << 9; m++) { const pick4 = people.filter((_, i) => m & (1 << i)); if (pick4.length === 4 && pick4.filter((x) => x === "W").length >= 2) n++; } return pick("pk-kaidah-pencacahan-009", n); },
  "pk-kaidah-pencacahan-010": () => fact(2) * fact(4) * fact(3),
  // peluang
  "pk-peluang-001": () => { const prime = (n: number) => n > 1 && range(2, n - 1).every((d) => n % d !== 0); return pick("pk-peluang-001", range(1, 6).filter(prime).length / 6); },
  "pk-peluang-002": () => ["AA", "AG", "GA", "GG"].filter((s) => s === "AA").length / 4,
  "pk-peluang-003": () => pick("pk-peluang-003", (4 + 3) / (4 + 5 + 3)),
  "pk-peluang-004": () => { let n = 0; for (const a of range(1, 6)) for (const b of range(1, 6)) if (a + b === 8) n++; return pick("pk-peluang-004", n / 36); },
  "pk-peluang-005": () => (range(1, 6).filter((n) => n % 3 === 0).length / 6) * 120,
  "pk-peluang-006": () => pick("pk-peluang-006", nCr(5, 2) / nCr(8, 2)),
  "pk-peluang-007": () => pick("pk-peluang-007", 0.8 * (1 - 0.6) + (1 - 0.8) * 0.6),
  "pk-peluang-008": () => { const d = range(1, 6), p = (f: (n: number) => boolean) => d.filter(f).length / 6; return [p((n) => n % 2 === 0) === 1 / 2, p((n) => n === 7) === 0, p((n) => n > 4) === 1 / 2, p((n) => n % 2 === 0) + p((n) => n % 2 === 1) === 1]; },
  "pk-peluang-009": () => { let n = 0; for (let m = 0; m < 16; m++) if ([0, 1, 2, 3].filter((i) => m & (1 << i)).length >= 3) n++; return pick("pk-peluang-009", n / 16); },
  "pk-peluang-010": () => { let n = 0, t = 0; for (const a of range(1, 9)) for (const b of range(a + 1, 9)) { t++; if ((a + b) % 2 === 0) n++; } const g = gcd(n, t); return n / g + t / g; },
  // perbandingan-kuantitas
  "pk-perbandingan-kuantitas-001": () => { const x = 3; return compare("pk-perbandingan-kuantitas-001", [[2 * x + 1, x ** 2 - 2]]); },
  "pk-perbandingan-kuantitas-002": () => compare("pk-perbandingan-kuantitas-002", [[0.3 * 70, 0.7 * 20]]),
  "pk-perbandingan-kuantitas-003": () => compare("pk-perbandingan-kuantitas-003", [[Math.sqrt(45), 7]]),
  "pk-perbandingan-kuantitas-004": () => compare("pk-perbandingan-kuantitas-004", range(3, 4).map((x) => [x ** 2, 3 * x] as [number, number])),
  "pk-perbandingan-kuantitas-005": () => compare("pk-perbandingan-kuantitas-005", [0.01, 0.5, 1, 2, 10, 1000].map((a) => [(a + 1) ** 2, a ** 2 + 1] as [number, number])),
  "pk-perbandingan-kuantitas-006": () => compare("pk-perbandingan-kuantitas-006", [[3, 12], [5, 10], [7.5, 7.5]].map(([a, b]) => [a + b, 3 * 10 - (a + b)] as [number, number]).map(([s, big]) => [s, big])),
  "pk-perbandingan-kuantitas-007": () => compare("pk-perbandingan-kuantitas-007", range(-20, 20).filter((x) => x * x === 16).map((x) => [x, 4] as [number, number])),
  "pk-perbandingan-kuantitas-008": () => compare("pk-perbandingan-kuantitas-008", [[(24 / 4) ** 2, (22 / 7) * 3.5 ** 2]]),
  "pk-perbandingan-kuantitas-009": () => compare("pk-perbandingan-kuantitas-009", range(1, 9).filter((x) => x - (10 - x) >= 3).map((x) => [x * (10 - x), 24] as [number, number])),
  "pk-perbandingan-kuantitas-010": () => compare("pk-perbandingan-kuantitas-010", [0.001, 0.1, 0.25, 0.5, 0.9, 0.999].map((x) => [1 / x - x, 0] as [number, number])),
  // kecukupan-data
  "pk-kecukupan-data-001": () => sufficiency(range(-20, 20), (x) => 2 * x + 3 === 11, (x) => x * x === 16, (x) => x),
  "pk-kecukupan-data-002": () => { const d = range(500, 10000, 500).flatMap((p) => range(500, 10000, 500).map((b) => ({ p, b }))); return sufficiency(d, (x) => 3 * x.p + 2 * x.b === 19000, (x) => x.b === 5000, (x) => x.p); },
  "pk-kecukupan-data-003": () => sufficiency(range(1, 60), (u) => u + 3 === 20, (u) => u - 5 === 12, (u) => u),
  "pk-kecukupan-data-004": () => sufficiency(range(-30, 30), (n) => n % 3 === 0, (n) => (3 * n) % 2 === 0, (n) => n % 2 === 0),
  "pk-kecukupan-data-005": () => { const rects = [...range(1, 16).map((l) => [17 - l, l]), ...range(1, 12).map((l) => [Math.sqrt(169 - l * l), l])].map(([p, l]) => ({ p, l })); const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9; return sufficiency(rects, (r) => eq(2 * (r.p + r.l), 34), (r) => eq(Math.hypot(r.p, r.l), 13), (r) => Math.round(r.p * r.l * 1e6) / 1e6); },
  "pk-kecukupan-data-006": () => { const d = [[95, 85, 80, 80], [95, 95, 75, 75], [95, 90, 70, 60], [90, 85, 85, 80], [95, 60, 60, 60]]; return sufficiency(d, (x) => sum(x) === 340, (x) => Math.max(...x) === 95, (x) => mean(x)); },
  "pk-kecukupan-data-007": () => { const d = range(-10, 10).flatMap((a) => range(-10, 10).map((b) => ({ a, b }))); return sufficiency(d, (x) => x.a - x.b === 4, (x) => 2 * x.a - 2 * x.b === 8, (x) => x.a + x.b); },
  "pk-kecukupan-data-008": () => { const d = range(12, 36, 6).flatMap((s) => [1, 1.5, 2].map((t) => ({ s, t }))); return sufficiency(d, (x) => x.s === 24, (x) => x.t === (8 * 60 + 45 - (7 * 60 + 15)) / 60, (x) => x.s / x.t); },
  "pk-kecukupan-data-009": () => { const d = range(1, 10).flatMap((x) => range(1, 10).map((y) => ({ x, y }))); return sufficiency(d, (p) => p.x * p.y === 6, (p) => p.x + p.y === 5, (p) => p.x); },
  "pk-kecukupan-data-010": () => sufficiency(range(-20, 20), (x) => 3 * x - 7 === 2, (x) => x ** 3 === 27, (x) => x),
};

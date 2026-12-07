/**
 * Hitung ulang kunci soal PU kuantitatif dan penalaran analitik.
 * Setiap fungsi menghitung dari data soal, bukan menyalin kunci.
 */
import { keyOf, permutations, type Checks } from "./types";

type Seat = Record<string, number>;
function arrangements(names: string[], ok: (s: Seat) => boolean): Seat[] {
  const slots = names.map((_, i) => i + 1);
  return permutations(slots)
    .map((p) => Object.fromEntries(names.map((n, i) => [n, p[i]])) as Seat)
    .filter(ok);
}
/** Nilai yang sama di semua susunan; error kalau tidak tunggal. */
function unique<T>(values: T[]): T {
  const set = [...new Set(values.map((v) => JSON.stringify(v)))];
  if (set.length !== 1) throw new Error(`jawaban tidak tunggal: ${set.join(" | ")}`);
  return JSON.parse(set[0]);
}
const who = (s: Seat, pos: number) => Object.keys(s).find((k) => s[k] === pos)!;

// Antrean: Ayu, Bima, Citra, Dodi, Eka, Fikri
const antreanRule = (s: Seat) =>
  s.Citra === s.Ayu + 1 && (s.Dodi === 1 || s.Dodi === 6) && s.Bima < s.Eka && s.Fikri === 3 && s.Eka !== 6;
const antrean = arrangements(["Ayu", "Bima", "Citra", "Dodi", "Eka", "Fikri"], antreanRule);

// Presentasi: Senin = 1 ... Jumat = 5
const G = ["P", "Q", "R", "S", "T"];
const presentasiBase = (s: Seat) => s.R === 3 && s.P < s.Q && s.S !== 1 && s.S !== 5;
const presentasi = arrangements(G, (s) => presentasiBase(s) && s.T === s.P + 1);

// Rumah susun: lantai 1 paling bawah
const rusun = arrangements(["Gita", "Hana", "Iwan", "Joko", "Kiki"], (s) =>
  s.Hana > s.Gita && s.Iwan === s.Joko - 1 && s.Kiki !== 1 && s.Kiki !== 5 && s.Gita !== 1,
);
const L = (names: string[]) => Object.fromEntries(names.map((n, i) => ["ABCDE"[i], n]));

// ---------- Kuantitatif ----------
const opt = (...values: (number | string)[]) => Object.fromEntries(values.map((v, i) => ["ABCDE"[i], v]));
/** Suku berikutnya dari barisan dengan aturan rekursif. */
function next(seq: number[], rule: (s: number[]) => number): number {
  return rule(seq);
}
const pena = {
  fiksi: [120, 150, 135, 160, 180, 140],
  nonfiksi: [80, 90, 110, 100, 120, 160],
  bulan: ["Januari", "Februari", "Maret", "April", "Mei", "Juni"],
};
const pengunjung = { Senin: 85, Selasa: 70, Rabu: 95, Kamis: 60, Jumat: 110, Sabtu: 120 };
const pv = Object.values(pengunjung);
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const mean = (a: number[]) => sum(a) / a.length;
/** Selesaikan a1 x + b1 y = c1, a2 x + b2 y = c2 (aturan Cramer). */
function solve2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number): [number, number] {
  const d = a1 * b2 - a2 * b1;
  return [(c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d];
}
/** Cari bilangan bulat di [lo, hi] yang memenuhi syarat; harus tunggal. */
function findInt(lo: number, hi: number, ok: (n: number) => boolean): number {
  const hits: number[] = [];
  for (let n = lo; n <= hi; n++) if (ok(n)) hits.push(n);
  if (hits.length !== 1) throw new Error(`ditemukan ${hits.length} solusi`);
  return hits[0];
}

export const checks: Checks = {
  // pola-bilangan
  "pu-pola-bilangan-001": () => keyOf(opt(17, 18, 19, 20, 21), next([3, 7, 11, 15], (s) => s[3] + (s[1] - s[0]))),
  "pu-pola-bilangan-002": () => keyOf(opt(72, 108, 148, 162, 216), next([2, 6, 18, 54], (s) => s[3] * (s[1] / s[0]))),
  "pu-pola-bilangan-003": () => 8 ** 2,
  "pu-pola-bilangan-004": () => {
    const s = [2, 5, 10, 17, 26];
    if (!s.every((v, i) => v === (i + 1) ** 2 + 1)) throw new Error("pola n^2+1 tidak cocok");
    return keyOf(opt(35, 36, 37, 38, 39), 6 ** 2 + 1);
  },
  "pu-pola-bilangan-005": () => keyOf(opt(11, 12, 13, 14, 16), 5 + 8),
  "pu-pola-bilangan-006": () => {
    const s = [4];
    for (let i = 1; i < 7; i++) s.push(s[i - 1] + (i % 2 === 1 ? 5 : -2));
    if (s.slice(0, 6).join() !== "4,9,7,12,10,15") throw new Error("pola tidak cocok");
    return keyOf(opt(11, 13, 17, 18, 20), s[6]);
  },
  "pu-pola-bilangan-007": () => {
    const s = [5];
    for (let i = 1; i < 6; i++) s.push(s[i - 1] * 2 - 2);
    if (s.slice(0, 5).join() !== "5,8,14,26,50") throw new Error("pola tidak cocok");
    return s[5];
  },
  "pu-pola-bilangan-008": () => {
    const s = [3];
    for (let i = 1; i < 6; i++) s.push(s[i - 1] + i * i);
    if (s.slice(0, 5).join() !== "3,4,8,17,33") throw new Error("pola tidak cocok");
    return keyOf(opt(49, 50, 56, 58, 66), s[5]);
  },
  "pu-pola-bilangan-009": () => {
    const s = [2, 3];
    while (s.length < 6) s.push(s[s.length - 1] * s[s.length - 2]);
    if (s.slice(0, 5).join() !== "2,3,6,18,108") throw new Error("pola tidak cocok");
    return keyOf(opt(216, 324, 648, 1296, 1944), s[5]);
  },
  "pu-pola-bilangan-010": () => {
    const s = [1];
    for (let i = 1; i < 10; i++) s.push(s[i - 1] + 2 * i);
    if (s.slice(0, 5).join() !== "1,3,7,13,21") throw new Error("pola tidak cocok");
    return s[9];
  },
  // tabel-grafik
  "pu-tabel-grafik-001": () => pena.fiksi[4] + pena.nonfiksi[4],
  "pu-tabel-grafik-002": () => {
    const months = pena.bulan.filter((_, i) => pena.nonfiksi[i] > pena.fiksi[i]);
    if (months.length !== 1) throw new Error("bulan tidak tunggal");
    return keyOf(opt("Januari", "Februari", "Maret", "April", "Juni"), months[0]);
  },
  "pu-tabel-grafik-003": () => keyOf(opt(25, 40, 50, 60, 150), ((pena.fiksi[4] - pena.fiksi[0]) / pena.fiksi[0]) * 100),
  "pu-tabel-grafik-004": () => mean(pena.nonfiksi),
  "pu-tabel-grafik-005": () => {
    const total = pena.fiksi.map((f, i) => f + pena.nonfiksi[i]);
    return [
      pena.fiksi.indexOf(Math.max(...pena.fiksi)) === 4,
      total[1] > total[2],
      pena.nonfiksi.every((v, i) => i === 0 || v > pena.nonfiksi[i - 1]),
      total[5] === 300,
    ];
  },
  "pu-tabel-grafik-006": () => keyOf(opt(80, 85, 90, 95, 100), mean(pv)),
  "pu-tabel-grafik-007": () => keyOf(opt("1 hari", "2 hari", "3 hari", "4 hari", "5 hari"), `${pv.filter((v) => v > mean(pv)).length} hari`),
  "pu-tabel-grafik-008": () => 95 * 7 - sum(pv),
  "pu-tabel-grafik-009": () => keyOf(opt(18, 20, 22, 24, 30), Math.round((pengunjung.Sabtu / sum(pv)) * 100)),
  "pu-tabel-grafik-010": () => keyOf(opt(40, 50, 60, 70, 80), Math.max(...pv) - Math.min(...pv)),
  // perbandingan-persen
  "pu-perbandingan-persen-001": () => keyOf(opt(110000, 120000, 125000, 130000, 135000), 150000 * (1 - 0.2)),
  "pu-perbandingan-persen-002": () => keyOf(opt(90000, 120000, 144000, 150000, 160000), (240000 * 5) / 8),
  "pu-perbandingan-persen-003": () => 0.15 * 360,
  "pu-perbandingan-persen-004": () => keyOf(opt(180000, 198000, 200000, 202000, 220000), 200000 * 1.1 * 0.9),
  "pu-perbandingan-persen-005": () => {
    const k = findInt(1, 50, (k) => 3 * (7 * k + 5) === 8 * (2 * k + 5));
    return keyOf(opt("8 tahun", "10 tahun", "12 tahun", "14 tahun", "15 tahun"), `${2 * k} tahun`);
  },
  "pu-perbandingan-persen-006": () => {
    const l = (36 * 4) / 9 - 4;
    return (l / (36 - 4)) * 100;
  },
  "pu-perbandingan-persen-007": () => keyOf(opt("8 hari", "9 hari", "10 hari", "12 hari", "22,5 hari"), `${(12 * 15) / 18} hari`),
  "pu-perbandingan-persen-008": () => {
    const a = 80000 * 0.75;
    const b = 80000 * 0.8 * 0.95;
    return [a < b, Math.abs((80000 - b) / 80000 - 0.25) < 1e-9, Math.abs(b - a - 800) < 1e-6, Math.abs(b - 60800) < 1e-6];
  },
  "pu-perbandingan-persen-009": () => keyOf(opt("10 liter", "15 liter", "20 liter", "25 liter", "60 liter"), `${(0.15 * 40) / 0.1 - 40} liter`),
  "pu-perbandingan-persen-010": () => {
    const modal = 50 * 12000;
    const jual = 50 * 0.9 * 15000;
    return keyOf(opt(10, 12.5, 15, 20, 25), ((jual - modal) / modal) * 100);
  },
  // aljabar-dua-variabel
  "pu-aljabar-dua-variabel-001": () => keyOf(opt(3, 5, 6, 7, 14), solve2(1, 1, 10, 1, -1, 4)[0]),
  "pu-aljabar-dua-variabel-002": () => keyOf(opt(4000, 5000, 6000, 7000, 8000), solve2(2, 1, 17000, 1, 1, 11000)[1]),
  "pu-aljabar-dua-variabel-003": () => 2 * ((17 - 2) / 3) - 1,
  "pu-aljabar-dua-variabel-004": () => {
    const [a, b] = solve2(1, 1, 30, 1, -1, 8);
    return keyOf(opt(176, 200, 209, 221, 240), a * b);
  },
  "pu-aljabar-dua-variabel-005": () => keyOf(opt(15, 20, 25, 30, 35), solve2(1, 1, 40, 2, 4, 110)[0]),
  "pu-aljabar-dua-variabel-006": () => {
    const [apel, jeruk] = solve2(3, 2, 105000, 2, 3, 95000);
    return apel + jeruk;
  },
  "pu-aljabar-dua-variabel-007": () => {
    const [x, y] = solve2(1, 2, 11, 3, -1, 5);
    return [x === 3, y === 5, x + y === 7, x * y === 12];
  },
  "pu-aljabar-dua-variabel-008": () => {
    const [x, y] = solve2(2, 3, 12, 1, -1, 1);
    return keyOf(opt(3, 4, 5, 6, 7), x + y);
  },
  "pu-aljabar-dua-variabel-009": () => {
    // R - 4 = 3(A - 4) -> R - 3A = -8 ; R + 4 = 2(A + 4) -> R - 2A = 4
    const [r] = solve2(1, -3, -8, 1, -2, 4);
    return keyOf(opt("20 tahun", "24 tahun", "28 tahun", "32 tahun", "36 tahun"), `${r} tahun`);
  },
  "pu-aljabar-dua-variabel-010": () => findInt(0, 400, (v) => 250000 * v + 150000 * (400 - v) === 74000000),

  "pu-penalaran-analitik-001": () =>
    keyOf(L(["Ayu", "Bima", "Citra", "Eka", "Fikri"]), unique(antrean.filter((s) => s.Dodi === 1).map((s) => who(s, 5)))),
  "pu-penalaran-analitik-002": () => antrean.length,
  "pu-penalaran-analitik-003": () => [
    antrean.every((s) => s.Citra !== 1),
    antrean.every((s) => s.Eka === s.Bima + 1),
    antrean.filter((s) => s.Ayu === 1).every((s) => s.Eka === 5) && antrean.some((s) => s.Ayu === 1),
    antrean.some((s) => s.Dodi === 1),
  ],
  "pu-penalaran-analitik-004": () =>
    keyOf(L(["Ayu", "Citra", "Dodi", "Eka", "Fikri"]), unique(antrean.filter((s) => s.Bima === 1).map((s) => who(s, 5)))),
  "pu-penalaran-analitik-005": () => keyOf(L(G), unique(presentasi.map((s) => who(s, 4)))),
  "pu-penalaran-analitik-006": () =>
    keyOf(L(["Senin", "Selasa", "Rabu", "Kamis", "Jumat"]), ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"][unique(presentasi.map((s) => s.Q)) - 1]),
  "pu-penalaran-analitik-007": () => arrangements(G, (s) => presentasiBase(s) && s.T > s.P).length,
  "pu-penalaran-analitik-008": () => keyOf(L(["Gita", "Hana", "Iwan", "Joko", "Kiki"]), unique(rusun.map((s) => who(s, 5)))),
  "pu-penalaran-analitik-009": () => keyOf(L(["Gita", "Hana", "Iwan", "Joko", "Kiki"]), unique(rusun.map((s) => who(s, 2)))),
  "pu-penalaran-analitik-010": () =>
    keyOf(L(["1", "2", "3", "4", "5"]), String(unique(rusun.filter((s) => s.Kiki < s.Gita).map((s) => s.Gita)))),
};

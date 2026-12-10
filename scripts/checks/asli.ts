/**
 * Hitung ulang kunci soal asli (content/asli) yang wajib dicek: PU kuantitatif dan penalaran analitik, PK, PM.
 * Setiap fungsi menghitung dari data soal, bukan menyalin kunci.
 */
import { range, sufficiency } from "./helpers";
import { keyOf, type Checks } from "./types";
import { checks as pk } from "./asli-pk";
import { checks as pm } from "./asli-pm";

const opt = (...values: (number | string)[]) => Object.fromEntries(values.map((v, i) => ["ABCDE"[i], v]));
const argmax = (xs: number[]) => xs.indexOf(Math.max(...xs));
const argmin = (xs: number[]) => xs.indexOf(Math.min(...xs));
const L = "ABCDE";

export const checks: Checks = {
  ...pk,
  ...pm,
  // ---------- PU Day 1 ----------
  "snbt25-pu-d1-21": () => {
    // hari 3..7: 66, 73, 70, 77, 74; selisih bergantian +7, -3
    const d = [66, 73, 70, 77, 74];
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "7,-3,7,-3") throw new Error("pola berubah");
    const day2 = d[0] - diffs[1]; // perubahan hari 2 -> 3 sama dengan pola -3
    const day1 = day2 - diffs[0];
    return keyOf(opt(62, 63, 70, 72, 76), day1);
  },
  "snbt25-pu-d1-22": () => keyOf(opt(20, 25, 30, 35, 40), (50 / 5) * 3),
  "snbt25-pu-d1-25": () => {
    const terima = [20, 25, 15, 25, 30], tolak = [5, 15, 10, 20, 15];
    return L[argmin(terima.map((t, i) => t / (t + tolak[i])))];
  },
  "snbt25-pu-d1-26": () => keyOf(opt(60, 72, 74, 98, 102), [13, 19, 23, 28, 17].filter((p) => p < 20).reduce((a, b) => a + b, 0) * 2),
  "snbt25-pu-d1-27": () => {
    const roti = [5, 8, 9, 12, 13];
    const diffs = roti.slice(1).map((x, i) => x - roti[i]);
    return keyOf(opt(14, 15, 16, 17, 18), roti[4] + diffs[diffs.length - 2]);
  },
  "snbt25-pu-d1-28": () => keyOf(opt(180, 185, 190, 192, 200), 240 * 0.8),
  "snbt25-pu-d1-29": () =>
    // x = banyak siswa yang ikut minimal satu kegiatan, k = banyak kegiatan
    sufficiency(
      range(0, 1500).flatMap((x) => [1, 10, 40].map((k) => ({ x, k }))),
      (c) => c.x === 900,
      (c) => c.x >= 30 && c.x <= c.k * 60,
      (c) => c.x > 750,
    ),
  "snbt25-pu-d1-30": () => {
    const biasa = [35, 30, 40, 25, 65], organik = [45, 50, 45, 50, 35];
    return L[argmax(biasa.map((b, i) => b * 1 + organik[i] * 5))];
  },

  // ---------- PU Day 2 ----------
  "snbt25-pu-d2-21": () => {
    const d = [191, 195, 190, 194, 189];
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "4,-5,4,-5") throw new Error("pola berubah");
    const day6 = d[4] + diffs[0], day7 = day6 + diffs[1];
    return keyOf(opt(184, 185, 188, 193, 194), day7);
  },
  "snbt25-pu-d2-22": () => keyOf(opt(67, 72, 82, 98, 120), (42 / 7) * 12),
  "snbt25-pu-d2-26": () =>
    keyOf(opt(96, 112, 136, 144, 172), ([15, 21, 19, 9, 36].filter((p) => p < 20).reduce((a, b) => a + b, 0) / 100) * 400),
  "snbt25-pu-d2-27": () => {
    const jual = [7, 8, 11, 12, 15];
    const diffs = jual.slice(1).map((x, i) => x - jual[i]);
    if (diffs.join() !== "1,3,1,3") throw new Error("pola berubah");
    return keyOf(opt(15, 16, 17, 18, 19), jual[4] + diffs[0]);
  },
  "snbt25-pu-d2-28": () => keyOf(opt(1_900_000, 1_950_000, 2_000_000, 2_050_000, 2_100_000), 3_000_000 * 0.65),
  "snbt25-pu-d2-29": () =>
    // n = unit terjual, p = harga rata-rata, pendapatan = n * p
    sufficiency(
      [100, 200, 250].flatMap((n) => [40_000, 50_000].map((p) => ({ n, p, r: n * p }))),
      (c) => c.n === 200 && c.p === 50_000,
      (c) => c.r === 10_000_000,
      (c) => c.r,
    ),
  "snbt25-pu-d2-30": () => {
    const makanan = [70, 80, 65, 100, 95], minuman = [65, 75, 85, 70, 75];
    return L[argmax(makanan.map((m, i) => m * 1 + minuman[i] * 4))];
  },

  // ---------- PU Day 3 Sesi 1 ----------
  "snbt25-pu-d3s1-21": () => {
    const d = [46, 40, 49, 43, 52]; // hari 3..7
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "-6,9,-6,9") throw new Error("pola berubah");
    const day2 = d[0] - diffs[1], day1 = day2 - diffs[0];
    return keyOf(opt(36, 37, 40, 42, 43), day1);
  },
  "snbt25-pu-d3s1-22": () => keyOf(opt(120, 150, 180, 200, 210), (45 / 3) * 12),
  "snbt25-pu-d3s1-25": () => {
    const beli = [15, 20, 25, 25, 30], jual = [20, 25, 40, 35, 45];
    return L[argmax(jual.map((j, i) => (j - beli[i]) / beli[i]))];
  },
  "snbt25-pu-d3s1-26": () =>
    keyOf(opt(27, 36, 45, 54, 60), ([36, 12, 18, 6, 28].filter((p) => p < 15).reduce((a, b) => a + b, 0) / 100) * 150),
  "snbt25-pu-d3s1-27": () => {
    const jual = [5, 8, 11, 14, 17];
    const diffs = new Set(jual.slice(1).map((x, i) => x - jual[i]));
    if (diffs.size !== 1) throw new Error("pola berubah");
    return keyOf(opt(18, 19, 20, 21, 22), jual[4] + [...diffs][0]);
  },
  "snbt25-pu-d3s1-28": () => keyOf(opt(4_200_000, 4_300_000, 4_400_000, 4_500_000, 5_000_000), 3_600_000 / 0.8),
  "snbt25-pu-d3s1-29": () =>
    // t5 = total tinggi 5 pemain (masing-masing > 190), total = total tinggi 20 pemain
    sufficiency(
      range(900, 1000).flatMap((t5) => [3400, 3500, 3600].map((total) => ({ t5, total }))),
      (c) => c.total === 3500,
      (c) => c.t5 > 950,
      (c) => (c.total - c.t5) / 15,
    ),
  "snbt25-pu-d3s1-30": () => {
    const penuh = [56, 32, 36, 52, 60], pisah = [40, 50, 50, 45, 35];
    return L[argmax(penuh.map((p, i) => p + pisah[i] * 4))];
  },

  // ---------- PU Day 4 Sesi 2 ----------
  "snbt25-pu-d4s2-21": () => {
    const d = [87, 95, 92, 100, 97]; // hari 3..7
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "8,-3,8,-3") throw new Error("pola berubah");
    const day2 = d[0] - diffs[1], day1 = day2 - diffs[0];
    return keyOf(opt(79, 82, 84, 86, 90), day1);
  },
  "snbt25-pu-d4s2-22": () => keyOf(opt(55, 65, 75, 85, 95), (30 / (7 + 3)) * (15 + 7 + 3)),
  "snbt25-pu-d4s2-25": () => {
    const bauksit = [10, 10, 15, 10, 15], nikel = [45, 55, 45, 45, 55];
    const share = nikel.map((n, i) => n / (n + bauksit[i]));
    if (share.filter((x) => x === Math.max(...share)).length !== 1) throw new Error("seri");
    return L[argmax(share)];
  },
  "snbt25-pu-d4s2-26": () =>
    keyOf(opt(16, 17, 26, 27, 29), ([30, 24, 12, 28, 6].filter((p) => p > 25).reduce((a, b) => a + b, 0) / 100) * 50),
  "snbt25-pu-d4s2-27": () => {
    const daya = [7, 9, 8, 10, 9];
    const diffs = daya.slice(1).map((x, i) => x - daya[i]);
    if (diffs.join() !== "2,-1,2,-1") throw new Error("pola berubah");
    return keyOf(opt(8, 9, 10, 11, 12), daya[4] + diffs[0]);
  },
  "snbt25-pu-d4s2-28": () =>
    keyOf(opt(9_500_000, 10_000_000, 10_500_000, 11_000_000, 11_500_000), Math.round(8_500_000 / 0.85)),
  "snbt25-pu-d4s2-29": () =>
    // t5 = total nilai 5 siswa, total = total nilai 40 siswa
    sufficiency(
      [400, 450, 500].flatMap((t5) => [2800, 3000, 3200].map((total) => ({ t5, total }))),
      (c) => c.total === 3000,
      (c) => c.t5 === 500,
      (c) => (c.total - c.t5) / 35,
    ),
  "snbt25-pu-d4s2-30": () => {
    const motor = [56, 80, 30, 72, 80], mobil = [25, 20, 28, 15, 12];
    return L[argmin(motor.map((m, i) => m + mobil[i] * 9))];
  },

  // ---------- PU Day 5 ----------
  "snbt25-pu-d5-21": () => {
    const d = [34, 42, 39, 47, 44];
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "8,-3,8,-3") throw new Error("pola berubah");
    return keyOf(opt(51, 50, 49, 47, 45), d[4] + diffs[0] + diffs[1]);
  },
  "snbt25-pu-d5-25": () => {
    const migas = [15, 10, 15, 20, 10], nonmigas = [5, 15, 20, 15, 20];
    return L[argmax(migas.map((m, i) => m / (m + nonmigas[i])))];
  },
  "snbt25-pu-d5-26": () =>
    keyOf(opt(8, 11, 16, 23, 26), ([26, 20, 32, 6, 16].filter((p) => p < 20).reduce((a, b) => a + b, 0) / 100) * 50),
  "snbt25-pu-d5-27": () => {
    const akuarium = [5, 8, 9, 12, 13];
    const diffs = akuarium.slice(1).map((x, i) => x - akuarium[i]);
    if (diffs.join() !== "3,1,3,1") throw new Error("pola berubah");
    return keyOf(opt(14, 15, 16, 17, 18), akuarium[4] + diffs[0]);
  },
  "snbt25-pu-d5-28": () => keyOf(opt(2_000_000, 2_100_000, 2_200_000, 2_400_000, 2_500_000), 1_600_000 / 0.8),
  "snbt25-pu-d5-29": () =>
    // m = mahasiswa yang ikut klub, cap = anggota maksimum per klub; jumlah minimal klub = ceil(m / cap)
    sufficiency(
      [600, 720, 900].flatMap((m) => [60, 80, 100].map((cap) => ({ m, cap }))),
      (c) => c.m === 720,
      (c) => c.cap === 80,
      (c) => Math.ceil(c.m / c.cap),
    ),

  // ---------- PU Day 6 ----------
  "snbt25-pu-d6-21": () => {
    const d = [59, 54, 62, 57, 65]; // hari 3..7
    const diffs = d.slice(1).map((x, i) => x - d[i]);
    if (diffs.join() !== "-5,8,-5,8") throw new Error("pola berubah");
    const day2 = d[0] - diffs[1], day1 = day2 - diffs[0];
    return keyOf(opt(49, 51, 54, 56, 67), day1);
  },
  "snbt25-pu-d6-22": () => keyOf(opt(96, 104, 112, 120, 128), (80 / (8 + 2)) * (8 + 4 + 2)),
  "snbt25-pu-d6-25": () => {
    const bisnis = [10, 10, 15, 15, 20], ekonomi = [40, 35, 40, 35, 35];
    return L[argmax(bisnis.map((b, i) => b / (b + ekonomi[i])))];
  },
  "snbt25-pu-d6-26": () =>
    keyOf(opt(76, 88, 96, 124, 160), ([36, 18, 26, 12, 8].filter((p) => p > 20).reduce((a, b) => a + b, 0) / 100) * 200),
  "snbt25-pu-d6-27": () => {
    const bendera = [7, 10, 15, 18, 23];
    const diffs = bendera.slice(1).map((x, i) => x - bendera[i]);
    if (diffs.join() !== "3,5,3,5") throw new Error("pola berubah");
    return keyOf(opt(22, 23, 24, 25, 26), bendera[4] + diffs[0]);
  },
  "snbt25-pu-d6-28": () => keyOf(opt(7_500_000, 8_000_000, 8_500_000, 9_000_000, 9_500_000), 5_000_000 * 1.6),
  "snbt25-pu-d6-29": () =>
    sufficiency(
      [2100, 2400, 2700].flatMap((total) => [70, 80, 90].map((avg) => ({ total, avg }))).filter((c) => c.total === c.avg * 30),
      (c) => c.avg === 80,
      (c) => c.total === 2400,
      (c) => c.avg,
    ),
  "snbt25-pu-d6-30": () => {
    const teori = [50, 40, 50, 70, 70], praktikum = [55, 60, 60, 55, 40];
    return L[argmin(teori.map((t, i) => t + praktikum[i] * 4))];
  },
};

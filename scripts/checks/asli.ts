/**
 * Hitung ulang kunci soal asli (content/asli) yang wajib dicek: PU kuantitatif dan penalaran analitik, PK, PM.
 * Setiap fungsi menghitung dari data soal, bukan menyalin kunci.
 */
import { range, sufficiency } from "./helpers";
import { keyOf, type Checks } from "./types";

const opt = (...values: (number | string)[]) => Object.fromEntries(values.map((v, i) => ["ABCDE"[i], v]));
const argmax = (xs: number[]) => xs.indexOf(Math.max(...xs));
const argmin = (xs: number[]) => xs.indexOf(Math.min(...xs));
const L = "ABCDE";

export const checks: Checks = {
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
};

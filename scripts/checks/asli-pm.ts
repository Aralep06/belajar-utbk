/** Hitung ulang kunci soal PM asli (content/asli/snbt25-pm.json). */
import { nCr, range } from "./helpers";
import type { Checks } from "./types";
import { pickv } from "./asli-lib";


export const checks: Checks = {
  // ---------- Day 1 Sesi 1 ----------
  "snbt25-pm-d1s1-01": () => pickv(10 * 24 * 23, 5400, 5520, 5750, 5760, 6000),
  "snbt25-pm-d1s1-02": () => pickv(nCr(10, 4) / nCr(25, 4), 16 / 1265, 4 / 25, 21 / 1265, 4 / 15, 10 / 25),
  "snbt25-pm-d1s1-03": () => pickv((15 * nCr(10, 2) + nCr(15, 2) * 10) / nCr(25, 3), 3 / 4, 2 / 3, 21 / 46, 27 / 92, 52 / 92),
  "snbt25-pm-d1s1-04": () => {
    // brute force semua susunan (ketua, bendahara, sekretaris)
    const sex = range(0, 24).map((i) => (i < 15 ? "L" : "P"));
    let ok = 0, all = 0;
    for (const k of range(0, 24)) for (const b of range(0, 24)) for (const s of range(0, 24)) {
      if (k === b || b === s || k === s) continue;
      all++;
      if (sex[s] === "P" && sex[k] !== sex[b]) ok++;
    }
    return pickv(ok / all, 2 / 75, 2 / 25, 9 / 92, 4 / 25, 9 / 46);
  },
  "snbt25-pm-d1s1-05": () => {
    const cell = (n: number, k: number) => 2 ** (8 * (n - 1) + k - 1);
    const cands = [(n: number) => 2 ** (n - 1), (n: number) => 2 ** (8 * n - 1), (n: number) => 2 * n - 1, (n: number) => 2 ** (8 * n - 8), (n: number) => 2 * n * n - 3 * n + 2];
    const ok = cands.map((f) => range(1, 8).every((n) => f(n) === cell(n, 1)));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d1s1-06": () => {
    const cell = (n: number, k: number) => 2 ** (8 * (n - 1) + k - 1);
    return [cell(2, 3) === 512, range(1, 5).reduce((s, k) => s + cell(1, k), 0) === 31, cell(8, 8) === 2 ** 64];
  },
  "snbt25-pm-d1s1-07": () => pickv(2 ** 16 / 2 ** 12, 4, 8, 16, 32, 64),
  "snbt25-pm-d1s1-08": () => pickv(range(1, 8).reduce((s, n) => s + 2 ** (n - 1) / 2 ** (2 * n - 2), 0), 255 / 256, 255 / 128, 127 / 256, 127 / 128, 127 / 64),
  "snbt25-pm-d1s1-09": () => pickv(4 - 4 / (5 / 3), 1, 1.4, 1.5, 1.6, 2),
  "snbt25-pm-d1s1-10": () => {
    const t = 4 - 4 / (5 / 3), k = 4 / (4 - t);
    return pickv(0.5 * k * k, 1 + 5 / 18, 1 + 6 / 18, 1 + 7 / 18, 1 + 8 / 18, 1 + 9 / 18);
  },
  "snbt25-pm-d1s1-11": () => pickv((4 / (4 / (4 - 2))) / 2, 1, 1.25, 1.5, 1.75, 2),
  "snbt25-pm-d1s1-12": () => {
    const shadow = (t: number) => (2 * 4) / (4 - t);
    return pickv(shadow(2.5) - shadow(1), 14 / 6, 15 / 6, 16 / 6, 17 / 6, 18 / 6);
  },
  "snbt25-pm-d1s1-17": () => {
    const f = [36, 3.6, 0.36, 0.0036, 0.000036], x = 7, m2 = 36 * x;
    return "ABCDE"[f.findIndex((c) => Math.abs(c * x - m2 / 10000) < 1e-12)];
  },
  "snbt25-pm-d1s1-18": () => pickv((36 * 36) / 12, 72, 78, 90, 96, 108),
  "snbt25-pm-d1s1-19": () => {
    const w = 2 * 6 + 1 * 0.5, l = 18 * 6 + 17 * 0.5;
    if (w !== 12.5) throw new Error("lebar");
    return pickv(l, 116.5, 115.5, 112.5, 110.5, 109.5);
  },
  "snbt25-pm-d1s1-20": () => pickv((26000000 / 650000) * 36, 1340, 1440, 1460, 1540, 1560),
  // ---------- Day 1 Sesi 2 ----------
  "snbt25-pm-d1s2-09": () => pickv((1.8 * (40 - 1.5)) / 1.5, 46.1, 46.2, 46.3, 46.4, 46.5),
  "snbt25-pm-d1s2-10": () => {
    const OC = Math.hypot(40, 30), x = (1.8 * OC) / (34.2 + 1.8);
    return pickv(x, 2.4, 2.5, 3.0, 3.2, 3.3);
  },
  "snbt25-pm-d1s2-11": () => pickv((1.8 * (Math.hypot(40, 30) - 1.5)) / 1.5 - 34.2, 18, 19, 21, 24, 25),
  "snbt25-pm-d1s2-12": () => {
    // g/d = 2/(10-d) dan g = 1,25(d - 1,6); cari d di (1,6; 10)
    const gs = range(1601, 9999).map((k) => k / 1000).filter((d) => {
      const f = (x: number) => (2 * x) / (10 - x) - 1.25 * (x - 1.6);
      return Math.sign(f(d)) !== Math.sign(f(d + 0.001));
    }).map((d) => 1.25 * (d + 0.0005 - 1.6));
    const opts = [6, 6.8, 7, 8, 8.2], hit = opts.map((o) => gs.some((g) => Math.abs(g - o) < 0.01));
    if (hit.filter(Boolean).length !== 1) throw new Error("tidak tunggal");
    return "ABCDE"[hit.indexOf(true)];
  },
};

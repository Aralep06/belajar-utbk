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
  // ---------- Day 2 Sesi 1 ----------
  "snbt25-pm-d2s1-01": () => pickv(10 * 23 * 22, 1260, 3600, 5060, 6280, 6900),
  "snbt25-pm-d2s1-02": () => pickv(nCr(10, 4) / nCr(24, 4), 5 / 253, 7 / 253, 10 / 253, 10 / 24, 10 / 14),
  "snbt25-pm-d2s1-03": () => pickv((nCr(10, 3) + nCr(14, 3)) / nCr(24, 3), 1 / 12, 61 / 506, 1 / 8, 6 / 35, 11 / 46),
  "snbt25-pm-d2s1-04": () => {
    const side = range(0, 23).map((i) => (i < 10 ? "U" : "S"));
    let ok = 0, all = 0;
    for (const k of range(0, 23)) for (const b of range(0, 23)) for (const s of range(0, 23)) {
      if (k === b || b === s || k === s) continue;
      all++;
      if (side[k] === "U" && side[b] !== side[s]) ok++;
    }
    return pickv(ok / all, 4 / 35, 6 / 35, 105 / 506, 115 / 506, 125 / 506);
  },
  "snbt25-pm-d2s1-05": () => {
    const white = (n: number): number => (n === 64 ? 1 : white(n + 1) + 3);
    const cands = [(n: number) => 193 - 3 * n, (n: number) => 193 + 3 * n, (n: number) => 193 - n, (n: number) => 192 - n, (n: number) => 192 + n];
    const ok = cands.map((f) => range(1, 64).every((n) => f(n) === white(n)));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d2s1-06": () => {
    const red = (n: number) => 2 * n - 1, white = (n: number) => 193 - 3 * n;
    return [red(64) + white(64) === 128, white(4) === 181, Math.abs(red(11) - white(11)) === 141];
  },
  "snbt25-pm-d2s1-07": () => pickv(range(1, 4).reduce((s, n) => s + (2 * n - 1) + (193 - 3 * n), 0), 731, 750, 758, 819, 823),
  "snbt25-pm-d2s1-08": () => pickv(range(5, 7).reduce((s, n) => s + (2 * n - 1) + (193 - 3 * n) + 2 * n, 0), 590, 591, 592, 593, 594),
  "snbt25-pm-d2s1-09": () => pickv((1.5 * (15 + 5)) / 5, 5.8, 5.9, 6.0, 6.2, 6.5),
  "snbt25-pm-d2s1-10": () => pickv((10 * 9) / 1.8 - 9, 42, 41, 40, 39, 38),
  "snbt25-pm-d2s1-11": () => pickv((5 * 10) / (10 - 8), 16, 18, 20, 24, 25),
  "snbt25-pm-d2s1-12": () => {
    const sh = (h: number) => (5 * 10) / (10 - h);
    return pickv(sh(8) - sh(5), 14, 14.2, 14.5, 14.7, 15);
  },
  "snbt25-pm-d2s1-17": () => {
    const f = [3364, 116, 33.64, 1.16, 0.3364], x = 9;
    return "ABCDE"[f.findIndex((c) => Math.abs(c * x - 0.58 * 0.58 * x) < 1e-9)];
  },
  "snbt25-pm-d2s1-18": () => pickv((15 / Math.round(1.74 / 0.58)) * 0.58, 2.0, 2.9, 3.1, 3.2, 3.3),
  "snbt25-pm-d2s1-20": () => pickv((2250000 / 150000) * (0.58 + 0.04) ** 2, 5.046, 5.4, 5.766, 5.846, 6.144),
  // ---------- Day 2 Sesi 2 ----------
  "snbt25-pm-d2s2-01": () => pickv(8 * 12 * 18 * 17, 13824, 17280, 27648, 29376, 31104),
  "snbt25-pm-d2s2-02": () => pickv(nCr(8, 4) / nCr(20, 4), 14 / 969, 29 / 969, 56 / 969, 1 / 6, 1 / 3),
  "snbt25-pm-d2s2-03": () => pickv((8 * nCr(12, 2) + nCr(12, 3)) / nCr(20, 3), 55 / 285, 139 / 285, 19 / 76, 187 / 285, 55 / 76),
  "snbt25-pm-d2s2-04": () => {
    const side = range(0, 19).map((i) => (i < 8 ? "U" : "S"));
    let ok = 0, all = 0;
    for (const k of range(0, 19)) for (const w of range(0, 19)) for (const b of range(0, 19)) for (const s of range(0, 19)) {
      if (new Set([k, w, b, s]).size < 4) continue;
      all++;
      if (side[k] !== side[w] && side[b] === "S" && side[s] === "S") ok++;
    }
    return pickv(ok / all, 88 / 969, 132 / 969, 176 / 969, 220 / 969, 264 / 969);
  },
  "snbt25-pm-d2s2-06": () => {
    const box = (n: number) => ({ color: n % 2 ? "biru" : "hijau", count: 2 ** (n - 1) });
    return [box(7).color === "biru" && box(7).count === 64, box(12).color === "hijau" && box(12).count === 2048, Math.abs(box(6).count - box(9).count) === 216];
  },
  "snbt25-pm-d2s2-07": () => {
    const blue = range(1, 12).filter((n) => n % 2).slice(-4), green = range(1, 12).filter((n) => n % 2 === 0).slice(0, 4);
    const s = (xs: number[]) => xs.reduce((a, n) => a + 2 ** (n - 1), 0);
    return pickv(s(blue) - s(green), 1110, 1190, 1360, 2275, 2730);
  },
  "snbt25-pm-d2s2-08": () => pickv(2 ** 6 + 10 + 3 * (12 - 7), 31, 45, 75, 89, 156),
  "snbt25-pm-d2s2-09": () => pickv(0.5 + ((1.75 - 0.5) / 1) * 21, 25, 25.5, 27.75, 26.5, 26.75),
  "snbt25-pm-d2s2-10": () => pickv(1 * 1.8 * (21 / 14) ** 2, 4.05, 4.1, 4.15, 4.2, 4.35),
  "snbt25-pm-d2s2-11": () => pickv((2 * 21) / 20, 2.05, 2.1, 2.21, 2.24, 2.25),
  "snbt25-pm-d2s2-12": () => {
    const d = (h: number) => (20 * h) / (21 - h);
    return pickv(d(3) - d(1), 2.25, 7 / 3, 2.5, 10 / 3, 3.5);
  },
  // ---------- Day 3 Sesi 1 ----------
  "snbt25-pm-d3s1-05": () => {
    const K = [2]; for (let n = 2; n <= 10; n++) K.push(K[n - 2] + (n - 1));
    const cands = [(n: number) => n * n / 2 + 2 * n - 0.5, (n: number) => n * n / 2 + 3 * n - 1.5, (n: number) => n * n / 2 - n / 2 + 2, (n: number) => -n * n / 2 + 4 * n - 1.5, (n: number) => -n * n / 2 + n / 2 + 2];
    const ok = cands.map((f) => range(1, 10).every((n) => f(n) === K[n - 1]));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d3s1-09": () => pickv((2.5 * 0.8) / (2.5 - 1.5), 1.5, 1.8, 2.0, 2.4, 2.5),
  "snbt25-pm-d3s1-10": () => {
    const h = 2.5 - 2.5 / (5 / 3), k = (2.5 - h) / (2.5 - h - 0.1);
    return pickv(k * k, (15 / 13) ** 2, (15 / 14) ** 2, (16 / 15) ** 2, (16 / 14) ** 2, (16 / 13) ** 2);
  },
  "snbt25-pm-d3s1-11": () => {
    const k = 2.5 / (2.5 - 1.5), A = [3, 0], B = [3, 4]; // P di (0,0), PA = 3, AB tegak lurus PA, PB = 5
    if (Math.hypot(B[0], B[1]) !== 5) throw new Error("PB");
    return pickv(Math.hypot(k * B[0] - k * A[0], k * B[1] - k * A[1]), 9, 9.5, 10, 10.5, 11);
  },
  "snbt25-pm-d3s1-17": () => {
    const f = [0.3364, 1.16, 33.64, 116, 3364];
    return "ABCDE"[f.findIndex((c) => Math.abs(c - 0.58 * 0.58) < 1e-12)];
  },
  "snbt25-pm-d3s1-18": () => pickv(Math.sqrt(49) * 0.58, 4.02, 4.03, 4.06, 4.1, 4.2),
  "snbt25-pm-d3s1-19": () => pickv(Math.sqrt(64) * (0.58 + 0.04), 4.2, 4.34, 4.64, 4.8, 4.96),
  // ---------- Day 3 Sesi 2 ----------
  "snbt25-pm-d3s2-01": () => pickv(10 * 21 * 20, 4400, 4200, 4000, 1320, 1230),
  "snbt25-pm-d3s2-03": () => pickv((12 * nCr(10, 2) + nCr(10, 3)) / nCr(22, 3), 5 / 6, 3 / 7, 4 / 11, 5 / 22, 2 / 11),
  "snbt25-pm-d3s2-05": () => {
    const T = [150, 214, 262, 298, 325];
    const cands = [(n: number) => 150 + 64 * (3 / 4) ** (n - 1) - 18, (n: number) => 150 + (64 * (1 - (3 / 4) ** (n - 1))) / (1 - 3 / 4)];
    const ok = cands.map((f) => T.every((t, i) => Math.abs(f(i + 1) - t) < 1e-9));
    // A, B, C tidak cocok dengan data (dicek manual: A memberi T2 = 214, T3 = 280; C memberi T3 = 198)
    const tA = [150]; for (let n = 1; n < 5; n++) tA.push(tA[n - 1] + 2 * (n - 1) + 64);
    const tC = (n: number) => 150 + 64 * (3 / 4) ** (n - 2);
    if (tA.every((t, i) => t === T[i]) || [2, 3, 4, 5].every((n) => Math.abs(tC(n) - T[n - 1]) < 1e-9)) throw new Error("A/C cocok");
    if (!ok[1] || ok[0]) throw new Error("opsi");
    return "E";
  },
  "snbt25-pm-d3s2-06": () => {
    const inc = (k: number) => 64 * (3 / 4) ** (k - 1), T = (n: number) => 150 + range(1, n - 1).reduce((s, k) => s + inc(k), 0);
    return [inc(5) === 20.25, T(6) === 346.25, inc(2) / inc(1) === 0.75 && inc(3) / inc(2) === 0.75];
  },
  "snbt25-pm-d3s2-07": () => pickv(150 + 64 / (1 - 3 / 4), 366, 388, 392, 406, 412),
  "snbt25-pm-d3s2-08": () => pickv((4 / 5) * 325 + range(1, 4).reduce((s, k) => s + 64 * (3 / 4) ** (k - 1), 0), 420, 425, 430, 435, 440),
  "snbt25-pm-d3s2-09": () => pickv(((6 * 3) / 10) * 100, 165, 170, 175, 180, 185),
  "snbt25-pm-d3s2-10": () => {
    const h = (6 * 3) / 10, k = 6 / (6 - h), tipX = 7 * k; // jarak tegak lurus ujung bayangan dari P
    if (Math.abs(tipX - 10) > 1e-9) throw new Error("tidak tepat di dinding");
    return pickv(0, 0, 3, 4, 5, 8);
  },
  "snbt25-pm-d3s2-17": () => pickv(0.45 * 0.45, 0.2015, 0.2025, 0.2045, 0.2105, 0.2205),
  "snbt25-pm-d3s2-18": () => pickv((8 * 42 + 9 * 8) / 100, 3.36, 3.48, 3.98, 4.02, 4.08),
  // ---------- Day 4 Sesi 1 ----------
  "snbt25-pm-d4s1-09": () => pickv((1.5 * 12) / 2, 7, 7.25, 8.25, 8.75, 9),
  "snbt25-pm-d4s1-10": () => {
    const d = (4.5 * (8 - 1.5)) / 1.5 - 12; // XQ
    return pickv((12 - d) / d, 3 / 5, 4 / 5, 5 / 7, 5 / 4, 5 / 3);
  },
  "snbt25-pm-d4s1-11": () => pickv(9 - ((9 - 1.75) / 10) * 12, 0.6, 0.5, 0.4, 0.3, 0.2),
  // ---------- Day 4 Sesi 2 ----------
  "snbt25-pm-d4s2-01": () => pickv(11 * 10 * 9, 990, 900, 198, 189, 119),
  "snbt25-pm-d4s2-02": () => pickv((nCr(11, 2) * 9) / nCr(20, 3), 11 / 76, 4 / 58, 33 / 76, 11 / 20, 3 / 5),
  "snbt25-pm-d4s2-03": () => {
    const g = range(0, 19).map((i) => (i < 11 ? "E" : "P"));
    let ok = 0, all = 0;
    for (const a of range(0, 19)) for (const b of range(0, 19)) for (const c of range(0, 19)) {
      if (a === b || b === c || a === c) continue;
      all++;
      if ((g[a] === "E" && g[b] === "P" && g[c] === "P") || (g[a] === "P" && g[b] === "E" && g[c] === "E")) ok++;
    }
    return pickv(ok / all, 3 / 16, 89 / 380, 99 / 380, 5 / 16, 6 / 16);
  },
  "snbt25-pm-d4s2-04": () => {
    const g = range(0, 19).map((i) => (i < 11 ? "E" : "P"));
    let ok = 0, all = 0;
    for (const a of range(0, 19)) for (const b of range(0, 19)) for (const c of range(0, 19)) {
      if (a === b || b === c || a === c) continue;
      all++;
      if (g[a] === "P" && g[b] !== g[c]) ok++;
    }
    return pickv(ok / all, 11 / 20, 9 / 20, 33 / 95, 22 / 95, 11 / 95);
  },
  "snbt25-pm-d4s2-05": () => {
    const J = [1]; for (let n = 2; n <= 12; n++) J.push(J[n - 2] + (n - 1));
    const cands = [(n: number) => n * n / 2 + n - 0.5, (n: number) => n * n / 2 + 2 * n - 1.5, (n: number) => n * n / 2 - n / 2 + 1, (n: number) => -n * n / 2 + 3 * n - 1.5, (n: number) => -n * n / 2 + n / 2 + 1];
    const ok = cands.map((f) => range(1, 12).every((n) => f(n) === J[n - 1]));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d4s2-06": () => {
    const J = (n: number) => (n * n - n) / 2 + 1;
    return [J(8) === 29, range(1, 7).reduce((s, n) => s + J(n), 0) === 65, J(11) - J(6) === 40];
  },
  "snbt25-pm-d4s2-08": () => {
    const J = (n: number) => (n * n - n) / 2 + 1;
    let s = 0, n = 0;
    while (s < 231) s += J(++n);
    if (s !== 231) throw new Error("tidak tepat");
    return pickv(n, 9, 10, 11, 12, 13);
  },
  "snbt25-pm-d4s2-09": () => pickv((12 * 3.6) / 1.8 - 3.6, 20.4, 20.8, 21.0, 22.0, 22.4),
  "snbt25-pm-d4s2-11": () => pickv((7.2 - 1.8) / 7.2, 1 / 4, 1 / 3, 2 / 5, 2 / 3, 3 / 4),
  "snbt25-pm-d4s2-12": () => pickv(10 - (36 * 10) / ((36 * 10) / (10 - 1) + 5), 3.0, 2.5, 2.0, 1.5, 1.2),
  "snbt25-pm-d4s2-17": () => pickv(0.68 * 0.68, 0.4244, 0.4264, 0.4624, 46.24, 4624),
  // ---------- Day 5 Sesi 1 ----------
  "snbt25-pm-d5s1-01": () => pickv(10 * 12 * 11, 1320, 1080, 660, 540, 340),
  "snbt25-pm-d5s1-02": () => pickv((12 * 10 * 9) / (22 * 21 * 20), 3 / 5, 9 / 55, 3 / 25, 9 / 77, 6 / 77),
  "snbt25-pm-d5s1-03": () => pickv((12 * 11 * 10 + 12 * 10 * 9) / (22 * 21 * 20), 6 / 77, 5 / 22, 20 / 77, 6 / 22, 2 / 7),
  "snbt25-pm-d5s1-04": () => {
    const g = range(0, 21).map((i) => (i < 12 ? "H" : "K"));
    let ok = 0, all = 0;
    for (const a of range(0, 21)) for (const b of range(0, 21)) for (const c of range(0, 21)) {
      if (a === b || b === c || a === c) continue;
      all++;
      if (g[b] === "K" && g[a] !== g[c]) ok++;
    }
    return pickv(ok / all, 18 / 77, 16 / 77, 12 / 77, 10 / 77, 9 / 77);
  },
  "snbt25-pm-d5s1-05": () => {
    const N = (300 - 90) / 3, b = (n: number) => 3 + (N - n);
    const cands = [(n: number) => 72 + n, (n: number) => 71 + n, (n: number) => 73 - n, (n: number) => 72 - n, (n: number) => 71 - n];
    const ok = cands.map((f) => range(1, N).every((n) => f(n) === b(n)));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d5s1-06": () => {
    const b = (n: number) => 73 - n;
    return [b(70 - 50 + 1) === 52, b(50) === 24, range(51, 70).reduce((s, n) => s + b(n), 0) === 750];
  },
  "snbt25-pm-d5s1-07": () => pickv((73 - 10) * 9, 36, 63, 108, 189, 567),
  "snbt25-pm-d5s1-09": () => pickv((52.2 + 1.8) / 1.8 - 1, 30.4, 30.2, 30.0, 29.4, 29.0),
  "snbt25-pm-d5s1-10": () => pickv(54 + (1.2 / 2) * 35, 76, 75, 74, 73, 72),
  "snbt25-pm-d5s1-11": () => pickv(54 + (1.2 / 0.5) * 29.5, 124.8, 124.6, 124.3, 123.6, 123.5),
  "snbt25-pm-d5s1-12": () => pickv(54 + (1.2 / 1.5) * 34, 82.0, 81.2, 79.4, 78.0, 76.0),
  "snbt25-pm-d5s1-17": () => pickv(0.52 * 0.52, 0.2074, 0.2704, 20.74, 27.04, 2704),
  "snbt25-pm-d5s1-18": () => {
    const opts: [number, number][] = [[4.1, 2.48], [4.12, 2.48], [4.12, 2.6], [4.16, 2.48], [4.16, 2.6]];
    const ok = opts.map(([a, b]) => Math.abs(a - 8 * 0.52) < 1e-9 && Math.abs(b - 5 * 0.52) < 1e-9);
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d5s1-19": () => pickv(10.5 / (0.5 * 0.5), 50, 48, 45, 42, 40),
  "snbt25-pm-d5s1-20": () => {
    const n = range(1, 100).filter((k) => (k > 30 ? 0.9 : 1) * 55000 * k === 1980000);
    if (n.length !== 1) throw new Error("tidak tunggal");
    return pickv(n[0] * 0.2704, 11.236, 10.816, 10.2752, 9.8838, 9.7344);
  },
  // ---------- Day 5 Sesi 2 ----------
  "snbt25-pm-d5s2-01": () => pickv(nCr(11, 2) * nCr(10, 2), 84, 100, 2310, 2475, 9900),
  "snbt25-pm-d5s2-02": () => pickv((9 / 17) * (8 / 16) * (8 / 15), 27 / 170, 13 / 85, 12 / 85, 21 / 170, 6 / 85),
  "snbt25-pm-d5s2-03": () => pickv((11 * nCr(10, 3) + nCr(11, 3) * 10) / nCr(21, 4), 81 / 133, 77 / 133, 70 / 133, 68 / 133, 66 / 133),
  "snbt25-pm-d5s2-04": () => pickv((11 * 10 * 9 + 10 * 11 * 9) / (21 * 20 * 19), 42 / 133, 33 / 133, 30 / 133, 45 / 266, 33 / 266),
  "snbt25-pm-d5s2-09": () => pickv((4 * 2.5) / (2.5 - 1), 25 / 3, 23 / 3, 22 / 3, 20 / 3, 19 / 3),
  "snbt25-pm-d5s2-10": () => pickv(2 * (6 / (2.5 - 1)), 9, 8, 7, 6, 4),
  "snbt25-pm-d5s2-12": () => {
    const k = 5 / (5 - 3), s = 9 / (k - 1), A = k * s, kD = (A - 3) / s, h = 5 - 5 / kD;
    return pickv(Math.round((3 - h) * 1000) / 10, 70, 60, 50, 45, 40);
  },
  // ---------- Day 6 Sesi 1 ----------
  "snbt25-pm-d6s1-01": () => pickv(nCr(10, 2) * nCr(11, 2), 100, 200, 1225, 2475, 9900),
  "snbt25-pm-d6s1-02": () => pickv((10 * 11 * 10 * 9) / (21 * 20 * 19 * 18), 15 / 266, 55 / 798, 55 / 399, 4 / 21, 11 / 21),
  "snbt25-pm-d6s1-03": () => pickv((nCr(11, 4) + 11 * nCr(10, 3)) / nCr(21, 4), 6 / 19, 40 / 133, 110 / 399, 20 / 133, 44 / 399),
  "snbt25-pm-d6s1-04": () => {
    const g = range(0, 20).map((i) => (i < 10 ? "M" : "H"));
    let ok = 0, all = 0;
    for (const e of range(0, 20)) for (const a of range(0, 20)) for (const c of range(0, 20)) for (const d of range(0, 20)) {
      if (new Set([e, a, c, d]).size < 4) continue;
      all++;
      if (g[e] === "M" && g[c] === g[d] && g[a] !== g[c]) ok++;
    }
    return pickv(ok / all, 10 / 99, 33 / 266, 1 / 8, 55 / 418, 14 / 99);
  },
  "snbt25-pm-d6s1-05": () => {
    const K = (n: number) => 2 * n + 2; // dua sisi panjang n meja + dua ujung
    const cands = [(n: number) => 4 * n - 2, (n: number) => 4 * n, (n: number) => 2 * n + 2, (n: number) => 2 * n * n + 2, (n: number) => n * n + 2 * n + 1];
    const ok = cands.map((f) => [1, 2, 3].every((n) => f(n) === [4, 6, 8][n - 1]) && range(1, 30).every((n) => f(n) === K(n)));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d6s1-06": () => {
    const K = (n: number) => 2 * n + 2;
    return [K(20) === 42, 4 * K(25) === 204, range(1, 10).every((k) => 4 * k === 4 * k * k)];
  },
  "snbt25-pm-d6s1-07": () => pickv(2 * 36 + 2 - 4 * Math.sqrt(36), 18, 24, 32, 50, 74),
  "snbt25-pm-d6s1-08": () => {
    // keliling bentuk L (lengan a dan b, berbagi satu meja) untuk semua pembagian a + b - 1 = 31
    const per = range(1, 31).map((a) => { const b = 32 - a; return 2 * (a + b); });
    if (new Set(per).size !== 1) throw new Error("tidak tunggal");
    return pickv(per[0], 32, 40, 48, 56, 64);
  },
  "snbt25-pm-d6s1-09": () => pickv(1.6 * 41 - 1.6, 72, 70, 68, 64, 62),
  "snbt25-pm-d6s1-10": () => pickv((1 / 1) * 31 + (3 / 1) * 31, 120, 121, 122, 123, 124),
  "snbt25-pm-d6s1-11": () => pickv(61.6 + (1.4 / 0.4) * 30.4, 165, 168, 173, 180, 183),
  "snbt25-pm-d6s1-12": () => pickv(1.4 * 31 - (1.4 / 2) * 31, 20.3, 21.0, 21.4, 21.7, 22.0),
  "snbt25-pm-d6s1-17": () => pickv(0.98 * 0.98, 9604, 9406, 96.04, 0.9604, 0.9406),
  "snbt25-pm-d6s1-18": () => pickv(5 * 0.98, 4.8, 4.58, 4.68, 4.89, 4.9),
  "snbt25-pm-d6s1-19": () => pickv((5 * 98 + 4 * 3 + 2 * 4) / 100, 4.9, 4.95, 5.0, 5.05, 5.1),
  "snbt25-pm-d6s1-20": () => {
    const n = Math.round(5.88 / 0.98) ** 2, price = 1440000 / (n * (n > 35 ? 0.8 : 1));
    return pickv(20 * price, 750000, 850000, 900000, 1000000, 1100000);
  },
  // ---------- Day 6 Sesi 2 ----------
  "snbt25-pm-d6s2-09": () => pickv((72 * 10) / 4.8 + 10, 170, 165, 160, 155, 150),
  "snbt25-pm-d6s2-10": () => pickv(1 / (7.2 / 79.2 - 4.8 / 76.8), 34.8, 35.0, 35.2, 35.4, 35.6),
  "snbt25-pm-d6s2-11": () => pickv((20 - 16) * (76.8 / 4.8), 66, 64, 56, 50, 44),
  "snbt25-pm-d6s2-12": () => pickv((Math.hypot(80, 60) - 80) * (4.8 / 76.8), 6.25, 5.0, 3.0, 2.75, 1.25),
  // ---------- Day 7 Sesi 1 ----------
  "snbt25-pm-d7s1-01": () => pickv((11 * (10 * 12 * 2)) / (23 * 22 * 21), 4 / 23, 34 / 161, 5 / 23, 40 / 161, 6 / 23),
  "snbt25-pm-d7s1-02": () => pickv(nCr(11, 3) * 12, 11880, 5940, 1980, 1080, 177),
  "snbt25-pm-d7s1-04": () => pickv((11 * nCr(12, 2) + nCr(12, 3)) / nCr(23, 3), 18 / 23, 43 / 161, 6 / 23, 86 / 161, 5 / 23),
  "snbt25-pm-d7s1-05": () => {
    const l = (n: number) => 2.3 + 0.25 * (n - 1), last = range(1, 28).find((n) => l(n) > 8)!;
    const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
    const cands: [(n: number) => number, number, number][] = [[(n) => 0.25 * n + 2.05, 1, 28], [(n) => 0.25 * n + 2.05, 1, 24], [(n) => 0.25 * n + 2.3, 0, 28], [(n) => 0.2 * n + 2.3, 0, 24], [(n) => 0.2 * n + 2.1, 1, 28]];
    const ok = cands.map(([f, lo, hi]) => lo === 1 && hi === last && range(1, last).every((n) => near(f(n), l(n))));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d7s1-07": () => {
    const l = (n: number) => 2.3 + 0.25 * (n - 1);
    return pickv(range(1, 18).filter((n) => ![10, 13, 17].includes(n)).reduce((s, n) => s + l(n), 0), 51.9, 57.2, 58.2, 63.5, 79.65);
  },
  "snbt25-pm-d7s1-08": () => {
    let d = 2.3, s = 0;
    for (let n = 1; n <= 28; n++) { s += d; if (d <= 8) d += 0.25; }
    return pickv(Math.round(s * 60), 7452, 8901, 9261, 9384, 9534);
  },
  "snbt25-pm-d7s1-10": () => pickv((9 * 6) / 3 - 6, 11, 12, 14, 15, 16),
  "snbt25-pm-d7s1-12": () => {
    const sh = (h: number) => (10 * 8) / (8 - h);
    return pickv(sh(3) - sh(2), 7 / 3, 8 / 3, 3, 10 / 3, 4);
  },
  "snbt25-pm-d7s1-17": () => pickv(0.2 * 0.2, 400, 40, 4, 0.4, 0.04),
  "snbt25-pm-d7s1-18": () => pickv(Math.sqrt(900) * 0.2, 5.6, 5.7, 5.8, 5.9, 6.0),
  "snbt25-pm-d7s1-20": () => {
    const diag = (n: number) => (n % 2 ? 2 * n - 1 : 2 * n), n = range(1, 50).filter((k) => diag(k) === 29);
    if (n.length !== 1) throw new Error("n");
    return pickv((n[0] * 0.2) ** 2, 6.76, 7.84, 9.0, 10.24, 12.0);
  },
  // ---------- Day 7 Sesi 2 ----------
  "snbt25-pm-d7s2-01": () => pickv(8 * 7 * 9, 144, 257, 504, 576, 648),
  "snbt25-pm-d7s2-02": () => pickv((nCr(8, 2) * nCr(9, 2)) / nCr(17, 4), 36 / 85, 20 / 85, 10 / 85, 6 / 85, 5 / 85),
  "snbt25-pm-d7s2-03": () => pickv((8 * nCr(9, 3) + 9 * nCr(8, 3)) / nCr(17, 4), 21 / 170, 17 / 72, 19 / 72, 25 / 72, 42 / 85),
  "snbt25-pm-d7s2-04": () => pickv((8 * 9 * 2 * 7 * 6) / (17 * 16 * 15 * 14), 3 / 170, 18 / 170, 17 / 72, 23 / 72, 25 / 72),
  "snbt25-pm-d7s2-09": () => pickv((32 * 4) / (2.6 - 0.6) - 4, 62, 60, 56, 64, 50),
  "snbt25-pm-d7s2-10": () => pickv(88 / (30 - 2), 23 / 7, 22 / 7, 19 / 7, 17 / 7, 15 / 7),
  "snbt25-pm-d7s2-11": () => pickv(((1.8 - 0.6) / 1) * 45 - 1.8, 52.2, 52.6, 53.0, 53.4, 54.0),
  "snbt25-pm-d7s2-13": () => {
    const v = [5, 6, 7, 8, 9], A = [2, 3, 2, 2, 1], B = [0, 2, 5, 1, 2];
    const m = (f: number[]) => f.reduce((s, x, i) => s + x * v[i], 0) / f.reduce((s, x) => s + x, 0);
    return pickv(Math.abs(m(A) - m(B)), 0.6, 0.65, 0.7, 0.75, 0.8);
  },
  "snbt25-pm-d7s2-14": () => {
    const v = [5, 6, 7, 8, 9], A = [2, 3, 2, 2, 1], B = [0, 2, 5, 1, 2];
    const list = (f: number[]) => f.flatMap((x, i) => Array(x).fill(v[i]) as number[]);
    const med = (xs: number[]) => (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2;
    const mode = (f: number[]) => v[f.indexOf(Math.max(...f))];
    const all = [...list(A), ...list(B)];
    return [Math.abs(all.reduce((s, x) => s + x, 0) / all.length - 7.3) < 1e-9, med(list(A)) < med(list(B)), mode(A) < mode(B)];
  },
  "snbt25-pm-d7s2-15": () => pickv(Math.abs(6.7 + 1 - (7.3 - 0.5)), 0.9, 1.8, 2.0, 6.9, 14.5),
  "snbt25-pm-d7s2-16": () => {
    const v = [5, 6, 7, 8, 9], f = [2, 5, 7, 3, 3], xs = f.flatMap((x, i) => Array(x).fill(v[i]) as number[]);
    const m = xs.reduce((s, x) => s + x, 0) / xs.length, sd = Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length);
    const sdS = Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
    const notYet = (s: number) => xs.filter((x) => !(x > m + s / 4)).length / xs.length;
    if (notYet(sd) !== notYet(sdS)) throw new Error("bergantung jenis simpangan baku");
    return pickv(notYet(sd) * 100, 70, 45, 40, 30, 15);
  },
  // ---------- Day 8 Sesi 1 ----------
  "snbt25-pm-d8s1-05": () => {
    const data = [2600, 3200, 3900, 4700];
    const cands = [[750, 1800], [850, 1700], [650, 1900], [550, 2000], [450, 2100]];
    const ok = cands.map(([b, c]) => data.every((v, i) => 50 * (i + 1) ** 2 + b * (i + 1) + c === v));
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d8s1-07": () => {
    const B = (n: number) => 50 * n * n + 450 * n + 2100;
    return pickv(Math.round((range(1, 10).reduce((s, n) => s + B(n), 0) + 85000) * 1.12), 150000, 155000, 166000, 168000, 180000);
  },
  "snbt25-pm-d8s1-09": () => pickv((3 * (5 + 7.5)) / 7.5, 7.5, 6.0, 5.5, 5.0, 4.5),
  "snbt25-pm-d8s1-12": () => {
    const h = (s: number) => (4.5 * s) / (2 + s), sI = (2 * 1.5) / (4.5 - 1.5);
    return pickv(h(sI + 0.25) - 1.5, 6 / 13, 5 / 13, 4 / 13, 3 / 13, 2 / 13);
  },
  "snbt25-pm-d8s1-17": () => {
    const f = (x: number) => ((4 * 65 + 5 * 8) / 100) * ((65 * x + 8 * (x + 1)) / 100);
    const cands = [[0.219, 0.024], [2.19, 0.24], [2.22, 0.24], [21.9, 2.4], [22.2, 2.4]];
    const ok = cands.map(([a, b]) => range(1, 10).every((x) => Math.abs(a * x + b - f(x)) < 1e-9));
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d8s1-18": () => {
    const side = (n: number) => Math.round(65 * n + 8 * (n + 1)) / 100, k = Math.sqrt(24 / 6);
    const opts: [number, number][] = [[2.27, 4.46], [2.27, 5.92], [3.0, 4.46], [3.0, 5.92], [4.46, 5.92]];
    const ok = opts.map(([a, b]) => Math.abs(a - side(2 * k)) < 1e-9 && Math.abs(b - side(3 * k)) < 1e-9);
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pm-d8s1-19": () => {
    const c = range(1, 20).find((n) => 65 * n + 8 * (n + 1) === 300)!;
    return pickv(c * (5 / 2) * c, 10, 20, 40, 60, 90);
  },
  "snbt25-pm-d8s1-20": () => {
    const cells = (800 / 400) / 0.25, side = (n: number) => (50 * n + 8 * (n + 1)) / 100;
    const arr = range(1, cells).filter((r) => cells % r === 0).map((r) => side(r) * side(cells / r));
    const best = Math.min(...arr);
    const opts: [number, number][] = [[0.66, 4.72], [1.0, 2.0], [1.24, 2.4], [1.82, 2.24], [2.0, 3.0]];
    const ok = opts.map(([a, b]) => Math.abs(a * b - best) < 1e-9 && range(1, cells).some((r) => Math.abs(side(r) - a) < 1e-9 && Math.abs(side(cells / r) - b) < 1e-9));
    if (ok.filter(Boolean).length !== 1) throw new Error("tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
};

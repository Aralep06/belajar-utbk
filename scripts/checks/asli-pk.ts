/** Hitung ulang kunci soal PK asli (content/asli/snbt25-pk.json). */
import { range, sufficiency } from "./helpers";
import type { Checks } from "./types";
import { choice, gcdInt, near, pickv, pq } from "./asli-lib";

const roots2 = (a: number, b: number, c: number) => {
  const D = b * b - 4 * a * c;
  return D < 0 ? [] : [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)];
};
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b), n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};
const modes = (xs: number[]) => {
  const c = new Map<number, number>();
  xs.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1));
  const m = Math.max(...c.values());
  return m === 1 ? [] : [...c].filter(([, v]) => v === m).map(([k]) => k);
};

export const checks: Checks = {
  // ---------- PK Day 1 Sesi 1 ----------
  "snbt25-pk-d1s1-01": () => (4 / (1 / 2)) ** 2,
  "snbt25-pk-d1s1-02": () => (2 ** 2 + 33 - 17) / 2,
  "snbt25-pk-d1s1-03": () => {
    const s = [2, 4, 8, 3, 6, 5, 7, 8, 4].sort((a, b) => b - a);
    return pickv(2 * s[2] - s[7], 14, 13, 12, 11, 10);
  },
  "snbt25-pk-d1s1-05": () => {
    const op = (x: number) => (x % 2 !== 0 ? (x + 3) / (x - 2) : x >= 0 ? (x * x + 2) / 2 : 2 * x * x + 1);
    return pickv(op(1 - op(2)), -7, 3, 4, 8, 9);
  },
  "snbt25-pk-d1s1-06": () => {
    const xs = roots2(1, 2, -8), f = (x: number) => 2 * x * x - x - 1;
    const K = xs.reduce((a, b) => (f(a) > f(b) ? a : b));
    return pickv(K, -4, -2, 0, 2, 4);
  },
  "snbt25-pk-d1s1-07": () => {
    const [x1, x2] = roots2(1, 2, -8), f = (x: number) => 2 * x * x - x - 1;
    return pickv((f(x2) - f(x1)) / (x2 - x1), -5, -1 / 5, 1, 1 / 5, 5);
  },
  "snbt25-pk-d1s1-08": () => {
    const [x1, x2] = roots2(1, 2, -8), f = (x: number) => 2 * x * x - x - 1;
    const p = -1 / ((f(x2) - f(x1)) / (x2 - x1)), q = 1 - p;
    return pickv(Math.round((p + q) * 1e9) / 1e9, -5, -1, -3 / 5, 3 / 5, 1);
  },
  "snbt25-pk-d1s1-09": () => pickv(8 - 3, Math.sqrt(41), 6, 3 * Math.sqrt(29), 5, 3),
  "snbt25-pk-d1s1-10": () => pickv(((8 - 2) * (8 - 3)) / 2, 9, 15, 3 * Math.sqrt(29), 18, 3 * Math.sqrt(41)),
  "snbt25-pk-d1s1-11": () => pickv((3 * 30) / 15, 2, (30 / 41) * Math.sqrt(41), (20 / 29) * Math.sqrt(29), 6, 10),
  "snbt25-pk-d1s1-12": () => {
    const g = gcdInt(49 ** 2 + 49, 12 ** 2 - 2 ** 2);
    return choice([10, 14, 35, 50].map((v) => g % v === 0));
  },
  "snbt25-pk-d1s1-13": () => choice([7, 12, 9, 24].map((v) => !(3 ** 2 < v && v < 3 * 9 + 1))),
  "snbt25-pk-d1s1-14": () => {
    const a = Math.acos(3 / 4), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(Math.sin(a), 4 / Math.sqrt(7)), eq(Math.tan(Math.PI / 2 - a), 3 / Math.sqrt(7)), Math.cos(a) < Math.sin(a), eq(Math.tan(a), Math.sqrt(7) / 3)]);
  },
  // E di ruas CD: L2/L1 = DE/DC, berapa pun di (0, 1]
  "snbt25-pk-d1s1-15": () => pq(range(1, 100).map((k) => [k / 100, 1 / 3])),
  "snbt25-pk-d1s1-16": () => {
    const op = (x: number, t: number, b: number, y: number, u: number, c: number) => (u * c * x - t * u - u) * (b - y);
    return pq([2, 3, 5, 7, 11, 97].map((a) => [op(3, 7, 5, 6, a, 2), 3]));
  },
  "snbt25-pk-d1s1-17": () => {
    // e bebas: d = (-4 - 5e)/2, f = 4; cek persamaan pertama lalu bandingkan
    return pq(range(-20, 20).map((e) => {
      const d = (-4 - 5 * e) / 2, f = 4;
      if (4 * d + 10 * e - f !== -12 || 2 * d + 5 * e + 2 * f !== 4) throw new Error("bukan solusi");
      return [f * f - (d * d + e * e), 17];
    }));
  },
  "snbt25-pk-d1s1-18": () => {
    const b = (16 / 3) * 6 - (1 + 4 + 7 + 3 + 8), xs = [1, 4, 7, 3, b, 8];
    return Math.round((Math.max(...xs) - Math.min(...xs) - mean(xs)) * 15);
  },
  "snbt25-pk-d1s1-19": () =>
    sufficiency(
      range(-10, 10),
      (a1) => (a1 + (a1 - 3)) % 2 !== 0,
      (a1) => (a1 - 3 + (a1 - 6)) % 2 !== 0,
      (a1) => (a1 - 3 * 2024) % 2 === 0,
    ),
  "snbt25-pk-d1s1-20": () =>
    sufficiency(
      range(1, 40).flatMap((b) => range(1, 40).map((d) => ({ b, d }))),
      (c) => c.b === 5 * c.d,
      (c) => c.b > c.d + 1,
      (c) => c.b * c.b - 4 * c.d >= 0,
    ),

  // ---------- PK Day 1 Sesi 2 ----------
  "snbt25-pk-d1s2-05": () => {
    const op = (y: number) => (y <= -5 ? (y - 5) / (y + 3) : y < 1 ? (y + 5) / (y - 1) : 2 - y * y);
    return pickv(op(6 + op(3)), -98, -11, -7, -2, 3);
  },
  "snbt25-pk-d1s2-06": () => pickv(Math.min(...roots2(2, -6, -8)), 35, 4, 1, 0, -1),
  "snbt25-pk-d1s2-07": () => {
    const [x1, x2] = roots2(2, -6, -8), g = (x: number) => x * x + 4 * x + 3;
    return pickv((g(x2) - g(x1)) / (x2 - x1), -9, -8, -7, 7, 8);
  },
  "snbt25-pk-d1s2-09": () => pickv(9 - 2, 3, 4, 7, 5 * Math.sqrt(2), Math.sqrt(58)),
  "snbt25-pk-d1s2-10": () => pickv(((6 - 2) * (9 - 2)) / 2, 6, 8, 14, 10 * Math.sqrt(2), 2 * Math.sqrt(58)),
  "snbt25-pk-d1s2-11": () => pickv((3 * 42) / 14, (7 / 29) * Math.sqrt(58), 9, (21 / 2) * Math.sqrt(2), 27, 42),
  "snbt25-pk-d1s2-12": () => {
    const g = gcdInt(31 ** 2 - 29 ** 2, 31 ** 2 - 1);
    return choice([16, 20, 28, 60].map((v) => g % v === 0));
  },
  "snbt25-pk-d1s2-13": () => choice([30, 20, 60, 90].map((v) => !(3 * 6 + 4 < v && v < 3 ** (6 - 2)))),
  "snbt25-pk-d1s2-14": () => {
    const t = Math.asin(1 / 4), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(Math.tan(t), 1 / Math.sqrt(15)), eq(Math.cos(t), Math.sqrt(15) / 4), Math.tan(t) > Math.sin(t), eq(Math.tan(Math.PI / 2 - t), Math.sqrt(15))]);
  },
  // T di RS: S(0,12), R(6,12) dengan P(0,0), Q(6,0)
  "snbt25-pk-d1s2-15": () =>
    pq(range(0, 600).map((k) => {
      const x = k / 100, K2 = 6 + Math.hypot(x, 12) + Math.hypot(6 - x, 12);
      return [K2 / 36, 1 / 2];
    })),
  "snbt25-pk-d1s2-16": () => {
    const op = (e: number, d: number, c: number, f: number, a: number, b: number) => a * b - (d - e - f) - c * e;
    return pq(range(-50, 50).map((y) => [op(y, 2, 1, 7, 3, 4), 7]));
  },
  "snbt25-pk-d1s2-17": () =>
    pq(range(-20, 20).map((c) => {
      const a = (7 + 2 * c) / 3, b = -6 - 3 * a + 2 * c;
      if (Math.abs(9 * a + b - 6 * c - 8) > 1e-9) throw new Error("bukan solusi");
      return [2 * b - 3 * a + 2 * c, 12];
    })),
  "snbt25-pk-d1s2-18": () => {
    const ok = range(1, 20).filter((c) => {
      const xs = [c, 7, 9, 4, 3, 6], m = modes(xs);
      return m.length === 1 && m[0] === median(xs);
    });
    if (ok.length !== 1) throw new Error("c tidak tunggal");
    const xs = [ok[0], 7, 9, 4, 3, 6];
    return Math.round((mean(xs) - Math.min(...xs)) * 12);
  },
  "snbt25-pk-d1s2-20": () =>
    sufficiency(
      range(1, 40).flatMap((a) => range(1, 40).map((c) => ({ a, c }))),
      (x) => x.a + x.c === 5,
      (x) => 2 * x.a - x.c === 7,
      (x) => (x.a - 1) ** 2 - 4 * x.c >= 0,
    ),

  // ---------- PK Day 2 ----------
  "snbt25-pk-d2-01": () => ((25 - 7) * 5) / 2,
  "snbt25-pk-d2-02": () => (8 * 4 + 4) / (11 - 2 * 4),
  "snbt25-pk-d2-03": () => {
    const s = [1, 3, 7, 2, 5, 4, 6, 7, 2].sort((a, b) => a - b);
    return pickv(5 * s[2] - s[6], 3, 4, 6, 8, 9);
  },
  "snbt25-pk-d2-06": () => {
    const a = Math.min(...roots2(2, -6, -8));
    return pickv(a * a + 4 * a + 3, 35, 4, 1, 0, -1);
  },
  "snbt25-pk-d2-08": () => {
    const [x1, x2] = roots2(2, -6, -8), g = (x: number) => x * x + 4 * x + 3, m = (g(x2) - g(x1)) / (x2 - x1);
    const lines: [number, number][] = [[9, 7], [9, -7], [7, -9], [7, 9], [-9, 7]];
    const hits = lines.map(([p, c], i) => (near(p, m) && near(p * -1 + c, 2) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error("garis tidak tunggal");
    return "ABCDE"[hits[0]];
  },
  "snbt25-pk-d2-09": () => pickv(7 - 2, 8, 7, 6, 5, 4),
  "snbt25-pk-d2-10": () => pickv((((11 - 3) + (10 - 4)) / 2) * (7 - 2), 15, 30, 35, 40, 70),
  "snbt25-pk-d2-11": () => pickv(105 / ((((11 - 3) + (10 - 4)) / 2) * 5), 3 / 2, 3, 7 / 2, 5, 7),
  "snbt25-pk-d2-12": () => {
    const g = gcdInt(45 ** 2 - 450, 18 ** 2 - 3 ** 2);
    return choice([9, 15, 35, 45].map((v) => g % v === 0));
  },
  "snbt25-pk-d2-13": () => choice([2, 3, 4, 6].map((v) => !(2 ** 2 < v && v < Math.sqrt(9) + 2))),
  "snbt25-pk-d2-14": () => {
    const t = Math.atan(1 / 3), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(Math.cos(t), 1 / Math.sqrt(10)), eq(Math.sin(t), 3 / Math.sqrt(10)), Math.cos(t) < Math.tan(t), eq(Math.tan(Math.PI / 2 - t), 3)]);
  },
  // U di dalam segitiga P(0,0), R(8,0), Q(4, h): sampel titik dalam
  "snbt25-pk-d2-15": () => {
    const h = 4 * Math.sqrt(3), L1 = 4 * h, S = [2, h / 2], T = [6, h / 2];
    const cases: [number, number][] = [];
    for (let i = 1; i < 40; i++)
      for (let j = 1; j < 40; j++) {
        const x = (8 * i) / 40, y = (h * j) / 40;
        if (y >= Math.min(h * x / 4, h * (8 - x) / 4)) continue;
        const area = Math.abs((T[0] - S[0]) * (y - S[1]) - (x - S[0]) * (T[1] - S[1])) / 2;
        cases.push([area / L1, 1 / 3]);
      }
    return pq(cases);
  },
  "snbt25-pk-d2-16": () => {
    const op = (m: number, u: number, b: number, n: number, t: number, a: number) => m * t * b - b * u - a * u + n;
    return pq(range(-30, 30).map((x) => [op(x, 6, 2, 8, 3, x), 4]));
  },
  "snbt25-pk-d2-17": () =>
    pq(range(-20, 20).map((z) => {
      const y = (7 + 4 * z) / 3, x = (13 + 3 * y - 4 * z) / 2;
      if (Math.abs(x + 6 * y - 8 * z - 24) > 1e-9) throw new Error("bukan solusi");
      return [2 * x - 9 * y + 12 * z, -1];
    })),
  "snbt25-pk-d2-18": () => {
    const ok = range(1, 30).filter((a) => {
      const xs = [7, 5, 8, 3, a];
      return Math.max(...xs) - Math.min(...xs) === 5 && mean(xs) > 6;
    });
    if (ok.length !== 1) throw new Error("a tidak tunggal");
    const xs = [7, 5, 8, 3, ok[0]];
    return Math.round((median(xs) - mean(xs)) * 15);
  },
  "snbt25-pk-d2-19": () =>
    sufficiency(
      range(-10, 10),
      (u1) => (u1 * (u1 + 5)) % 2 === 0,
      (u1) => Math.abs((u1 + 5) * (u1 + 15)) % 2 === 1,
      (u1) => (u1 + 2024 * 5) % 2 === 0,
    ),
  "snbt25-pk-d2-20": () =>
    sufficiency(
      range(1, 40).flatMap((b) => range(1, 40).map((c) => ({ b, c }))),
      (x) => 3 * x.b + x.c === 7,
      (x) => 2 * x.b - x.c === 3,
      (x) => (1 - x.c) ** 2 - 4 * (x.b - 1) >= 0,
    ),

  // ---------- PK Day 3 Sesi 1 ----------
  "snbt25-pk-d3s1-01": () => ((3 / 5) * 10) ** 2,
  "snbt25-pk-d3s1-02": () => 5 + 1 - 3,
  "snbt25-pk-d3s1-03": () => {
    const s = [3, 8, 1, 5, 3, 4, 9, 7].sort((a, b) => a - b);
    return pickv(s[0] + s[1] * s[2], 26, 23, 20, 15, 10);
  },
  "snbt25-pk-d3s1-05": () => {
    const op = (r: number) => (r % 2 !== 0 ? (1 - r * r) / 4 : r > 1 ? (r * r) / 4 - 3 : 4 - (r * r) / 2);
    return pickv(op(1 - op(-4)), -6, -2, 0, 2, 6);
  },
  "snbt25-pk-d3s1-06": () => pickv((-2 * (25 - 20) + 30) / 5, -5, -4, 4, 5, 7),
  "snbt25-pk-d3s1-07": () => {
    const a = 4, xs = roots2(1, -a / 2, -20 - 15), g = (x: number) => x * x - 20;
    if (!xs.some((x) => near(x, -5))) throw new Error("D tidak di potongan");
    return pickv((g(xs[1]) - g(xs[0])) / (xs[1] - xs[0]), -2, -1, 0, 1, 2);
  },
  "snbt25-pk-d3s1-08": () => {
    const m = -1 / 2; // tegak lurus gradien 2
    const lines: [number, number, number][] = [[1, 1, -2], [2, 1, -3], [1, -2, 1], [-2, -1, -3], [1, 2, -3]]; // py + qx + r = 0
    const hits = lines.map(([p, q, r], i) => (near(-q / p, m) && near(p + q + r, 0) ? i : -1)).filter((i) => i >= 0);
    if (hits.length !== 1) throw new Error("garis tidak tunggal");
    return "ABCDE"[hits[0]];
  },
  "snbt25-pk-d3s1-09": () => pickv(10 - 2, 8, 6, 3 * Math.sqrt(3), Math.sqrt(21), 4),
  "snbt25-pk-d3s1-10": () => pickv((6 * 8) / 2, 12, 3 * Math.sqrt(21), 9 * Math.sqrt(3), 18, 24),
  "snbt25-pk-d3s1-11": () => pickv(48 / 24, 4, 8 / 3, 2, (16 / 63) * Math.sqrt(21), (16 / 27) * Math.sqrt(3)),
  "snbt25-pk-d3s1-12": () => {
    const g = gcdInt(16 ** 2 + 80, 18 ** 2 - 72);
    return choice([6, 7, 14, 21].map((v) => g % v === 0));
  },
  "snbt25-pk-d3s1-13": () => choice([64, 25, 16, 9].map((v) => !(2 * 2 + 6 < v && v < 4 ** 2))),
  "snbt25-pk-d3s1-14": () => {
    const a = Math.acos(3 / 7), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(1 / Math.sin(a), 7 / Math.sqrt(40)), eq(Math.tan(a), Math.sqrt(40) / 3), Math.cos(a) < Math.sin(a), eq(Math.cos(Math.PI / 2 - a), 7 / Math.sqrt(40))]);
  },
  "snbt25-pk-d3s1-15": () => pq(range(1, 300).map((k) => { const x = k / 100; return [14 / (4 + x + Math.hypot(4, x)), 8 / 7]; })),
  "snbt25-pk-d3s1-16": () => pq(range(1, 50).map((k) => 2 * k).map((e) => [(3 - 1 + e) * (1 + 2 - e), 5])),
  "snbt25-pk-d3s1-17": () =>
    pq(range(-20, 20).map((v) => {
      const w = 2 * v - 4, u = 12 + 2 * v - w;
      if (u + 6 * v - 3 * w !== 28) throw new Error("bukan solusi");
      return [u - 4 * v + 2 * w, 6];
    })),
  "snbt25-pk-d3s1-18": () => {
    const x = (31 / 6) * 6 - (3 + 5 + 6 + 2 + 7), xs = [3, 5, 6, 2, 7, x];
    return Math.round((median(xs) + mean(xs)) * 3);
  },
  "snbt25-pk-d3s1-19": () =>
    sufficiency(
      range(-300, 600),
      (u25) => u25 < 0,
      (u25) => u25 > -9,
      (u25) => { const u1 = u25 + 24 * 3; return (225 * (2 * u1 + 224 * -3)) / 2 > 225; },
    ),
  "snbt25-pk-d3s1-20": () =>
    sufficiency(
      range(-20, 20).flatMap((a) => range(-20, 20).map((b) => ({ a, b }))),
      (x) => x.a > -1 && x.b > -5,
      (x) => x.a < 3 && x.b <= 5,
      (x) => 16 - 4 * (1 + x.a - x.b) >= 0,
    ),

  // ---------- PK Day 4 ----------
  "snbt25-pk-d4-01": () => 9 / 4 - 1 / 4,
  "snbt25-pk-d4-02": () => 15 - (4 - 6),
  "snbt25-pk-d4-03": () => {
    const s = [7, 1, 3, 5, 2, 5, 1, 4, 6, 9].sort((a, b) => a - b);
    return pickv(s[2] + 2 * s[7], 18, 17, 16, 14, 12);
  },
  "snbt25-pk-d4-05": () => {
    const op = (z: number) => (z < 0 && z % 2 !== 0 ? (16 - z * z) / 3 : z > 0 && z % 2 === 0 ? 36 / (5 * z + 2) : 4 / (5 * z * z - 9 * z + 2));
    return pickv(op(3 - op(2)), 0, 2, 4, 6, 20);
  },
  "snbt25-pk-d4-06": () => {
    const xs = roots2(1, -3, 2), f = (x: number) => 2 * x * x - x + 1;
    return pickv(xs.reduce((a, b) => (f(a) < f(b) ? a : b)), 1, 2, 3, 6, 7);
  },
  "snbt25-pk-d4-07": () => {
    const [x1, x2] = roots2(1, -3, 2), f = (x: number) => 2 * x * x - x + 1;
    return pickv((f(x2) - f(x1)) / (x2 - x1), 1 / 6, 1 / 5, 1, 5, 6);
  },
  "snbt25-pk-d4-08": () => {
    const [x1, x2] = roots2(1, -3, 2), f = (x: number) => 2 * x * x - x + 1, k = (f(x2) - f(x1)) / (x2 - x1), c = k * 5 - 3;
    return pickv(c - k, -17, -4, 5, 17, 27);
  },
  "snbt25-pk-d4-12": () => {
    const g = gcdInt(10 ** 2 + 170, 25 ** 2 - 175);
    return choice([4, 6, 50, 90].map((v) => g % v === 0));
  },
  "snbt25-pk-d4-14": () => {
    const a = Math.atan(3), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(Math.sin(a), 1 / Math.sqrt(10)), Math.tan(a) < Math.sin(a), eq(Math.cos(a), 3 / Math.sqrt(10)), eq(Math.tan(Math.PI / 2 - a), 1 / 3)]);
  },
  "snbt25-pk-d4-15": () => pq(range(1, 500).map((k) => [18 / (4 * (k / 100)), 4 / 5])),
  "snbt25-pk-d4-16": () => {
    const op = (u: number, v: number, w: number, x: number, y: number, z: number) => u * v - w * y - (z + x) + (w - z);
    return pq(range(-25, 25).filter((a) => a % 2 !== 0).map((a) => [op(a, 2, 1, 4, 3, a), 6]));
  },
  "snbt25-pk-d4-17": () =>
    pq(range(-20, 20).map((z) => {
      const y = (2 + 2 * z) / 3, x = 1 - 3 * y + 2 * z;
      if (Math.abs(x + 6 * y - 4 * z - 3) > 1e-9) throw new Error("bukan solusi");
      return [3 * x + 6 * y - 4 * z, 2];
    })),
  "snbt25-pk-d4-18": () => {
    const ok = range(1, 30).filter((a) => median([a, 4, 9, 2, 7, 5]) === 5);
    if (ok.length !== 1) throw new Error("a tidak tunggal");
    const xs = [ok[0], 4, 9, 2, 7, 5], m = modes(xs);
    if (m.length !== 1) throw new Error("modus tidak tunggal");
    return Math.round(mean(xs) * m[0] * 3);
  },
  "snbt25-pk-d4-19": () =>
    sufficiency(
      range(-100, 100).map((k) => k / 10),
      (a10) => a10 < -1,
      (a10) => a10 > -5,
      (a10) => a10 * (-3) ** 10 + a10 * (-3) ** 14 > 3333,
    ),
  "snbt25-pk-d4-20": () =>
    sufficiency(
      range(1, 30).flatMap((a) => range(1, 30).map((b) => ({ a, b }))),
      (x) => x.a * x.b === 4,
      (x) => 2 * x.a + x.b === 6,
      (x) => (x.a === 1 ? true : x.b * x.b - 8 * (x.a - 1) >= 0),
    ),
  "snbt25-pk-d5-01": () => (3 / (1 / 2)) ** 2,
  "snbt25-pk-d5-02": () => (2 * 4 + 4) / (6 - 4),
  "snbt25-pk-d5-05": () => {
    const op = (b: number) => (b < 0 && b % 2 === 0 ? 36 / (b - 5) : b > 0 && b % 2 !== 0 ? (3 * b - 7) * b : (5 * b) / 2);
    return pickv(op(-2 * op(1)), -20, -9, -4, 9, 20);
  },
  "snbt25-pk-d5-06": () => {
    const a = 9 + 18 - 3, b = (2 * a + 12) / 3, f = (x: number) => x * x + 6 * x - 3;
    const xs = roots2(1, 6 - b / 2, -3 + 6).filter((x) => Math.abs(x - 3) > 1e-9);
    if (xs.length !== 1) throw new Error("M tidak tunggal");
    return pickv(f(xs[0]), 8, 7, 4, 3, 1);
  },
  "snbt25-pk-d5-07": () => {
    const a = 9 + 18 - 3, b = (2 * a + 12) / 3;
    return pickv(b / 2, 1 / 12, 1 / 10, 2, 10, 12);
  },
  "snbt25-pk-d5-08": () => {
    const f = (x: number) => x * x + 6 * x - 3, m = (f(3) - f(1)) / (3 - 1), c = -1 / m, d = f(1) - c * 1;
    return pickv(c + d, -10, -1 / 10, 1 / 10, 4, 10);
  },
  "snbt25-pk-d5-09": () => pickv(6 - 2, 4, Math.sqrt(17), 5, 4 * Math.sqrt(2), 8),
  "snbt25-pk-d5-10": () => {
    const P = [[2, 1], [6, 0], [6, 5], [2, 9]];
    const s = P.reduce((acc, [x, y], i) => acc + x * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * y, 0);
    return pickv(Math.abs(s) / 2, 13, 26, 52, 65, 88);
  },
  "snbt25-pk-d5-11": () => {
    const P = [[2, 1], [6, 0], [6, 5], [2, 9]];
    const s = P.reduce((acc, [x, y], i) => acc + x * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * y, 0);
    return pickv((Math.abs(s) / 2) * 3, 26, 39, 78, 130, 156);
  },
  "snbt25-pk-d5-12": () => {
    const g = gcdInt(11 ** 2 - 1, 10 ** 2 - 20);
    return choice([20, 15, 10, 3].map((v) => g % v === 0));
  },
  "snbt25-pk-d5-13": () => choice([30, 20, 3, 10].map((v) => !(8 / (3 - 1) < v && v < 3 * 3))),
  "snbt25-pk-d5-14": () => {
    const b = Math.asin(6 / 7), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(Math.tan(b), 7 / Math.sqrt(13)), eq(Math.cos(Math.PI / 2 - b), 6 / 7), eq(1 / Math.cos(b), 6 / Math.sqrt(13)), Math.sin(b) > Math.cos(b)]);
  },
  "snbt25-pk-d5-15": () => pq(range(1, 89).map((k) => [(Math.PI * (k / 10) ** 2) / (Math.PI * 81), 1 / 2])),
  "snbt25-pk-d5-16": () => {
    const op = (i: number, j: number, f: number, k: number, g: number, h: number) => (f + g) * h - (i - j) + k;
    return pq(range(1, 40).filter((u) => u % 2 === 0).map((u) => [op(4, 7, 2, u, u, 2), 7]));
  },
  "snbt25-pk-d5-17": () =>
    pq(range(-20, 20).map((x) => {
      const y = 2 - 3 * x, z = 7 - 6 * x - 2 * y;
      if (Math.abs(9 * x + 3 * y + z - 9) > 1e-9) throw new Error("bukan solusi");
      return [12 * x + 4 * y - 3 * z, 0];
    })),
  "snbt25-pk-d5-18": () => {
    const ok = range(1, 30).filter((p) => median([9, 7, 8, 2, 3, p]) === 6.5);
    if (ok.length !== 1) throw new Error("p tidak tunggal");
    const xs = [9, 7, 8, 2, 3, ok[0]];
    return Math.round((Math.max(...xs) - Math.min(...xs) - 6.5) * 18);
  },
  "snbt25-pk-d5-20": () =>
    sufficiency(
      range(1, 30).flatMap((r) => range(1, 30).map((t) => ({ r, t }))),
      (x) => x.r + x.t <= 6,
      (x) => x.r * x.t === 6,
      (x) => (x.t - x.r) ** 2 - 24 >= 0,
    ),
  "snbt25-pk-d6s1-01": () => 6 / (2 / 3) + 5,
  "snbt25-pk-d6s1-02": () => (3 + 2) / (3 - 2),
  "snbt25-pk-d6s1-03": () => {
    const s = [5, 6, 8, 3, 5, 9, 7, 2, 5, 7].sort((a, b) => b - a);
    return pickv(2 * s[2] + s[6], 7, 17, 19, 20, 23);
  },
  "snbt25-pk-d6s1-06": () => {
    const g = (x: number) => x * x - 33, xs = roots2(1, 13, 42);
    return pickv(xs.reduce((a, b) => (g(a) < g(b) ? a : b)), -7, -6, 3, 16, 33);
  },
  "snbt25-pk-d6s1-07": () => {
    const [x1, x2] = roots2(1, 13, 42), g = (x: number) => x * x - 33;
    return pickv((g(x2) - g(x1)) / (x2 - x1), -13, -1 / 13, 1, 1 / 13, 13);
  },
  "snbt25-pk-d6s1-08": () => {
    const [x1, x2] = roots2(1, 13, 42), g = (x: number) => x * x - 33, m = (g(x2) - g(x1)) / (x2 - x1), c = 3 - m * -1;
    // opsi ditulis sebagai [koef y, koef x, konstanta] = 0
    const opts: [number, number, number][] = [[13, -1, -40], [1, -1, -4], [1, 13, 10], [1, -13, -16], [1, 3, -2]];
    const ok = opts.map(([p, r, s]) => Math.abs(-r / p - m) < 1e-9 && Math.abs(-s / p - c) < 1e-9);
    if (ok.filter(Boolean).length !== 1) throw new Error("opsi tidak tunggal");
    return "ABCDE"[ok.indexOf(true)];
  },
  "snbt25-pk-d6s1-09": () => pickv(7 - 2, 8, 7, 6, 5, 4),
  "snbt25-pk-d6s1-10": () => {
    const P = [[3, 2], [11, 2], [10, 7], [4, 7]];
    const s = P.reduce((acc, [x, y], i) => acc + x * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * y, 0);
    return pickv(Math.abs(s) / 2, 15, 30, 35, 40, 70);
  },
  "snbt25-pk-d6s1-11": () => {
    const P = [[3, 2], [11, 2], [10, 7], [4, 7]];
    const s = P.reduce((acc, [x, y], i) => acc + x * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * y, 0);
    return pickv(105 / (Math.abs(s) / 2), 3 / 2, 3, 7 / 2, 4, 8 / 3);
  },
  "snbt25-pk-d6s1-12": () => {
    const g = gcdInt(45 ** 2 - 450, 18 ** 2 - 3 ** 2);
    return choice([9, 15, 35, 45].map((v) => g % v === 0));
  },
  "snbt25-pk-d6s1-13": () => choice([64, 25, 16, 9].map((v) => !(-2 * 2 < v && v < 4 * 2))),
  "snbt25-pk-d6s1-14": () => {
    const a = Math.acos(3 / 7), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([eq(1 / Math.sin(a), 7 / Math.sqrt(40)), eq(Math.tan(a), Math.sqrt(40) / 3), Math.cos(a) < Math.sin(a), eq(Math.cos(Math.PI / 2 - a), 7 / Math.sqrt(40))]);
  },
  "snbt25-pk-d6s1-15": () => pq(range(1, 300).map((k) => { const t = k / 100; return [14 / (4 + t + Math.sqrt(16 + t * t)), 8 / 7]; })),
  "snbt25-pk-d6s1-16": () => {
    const op = (k: number, m: number, z: number, n: number, y: number, x: number) => (k - z + y) * (m + n - x);
    return pq(range(1, 40).filter((e) => e % 2 === 0).map((e) => [op(3, 1, 1, 2, e, e), 5]));
  },
  "snbt25-pk-d6s1-17": () =>
    pq(range(-20, 20).map((r) => {
      const p = 4 + 6 * r, q = 10 - 3 * p + 18 * r;
      if (Math.abs(2 * p + 3 * q - 12 * r - 2) > 1e-9) throw new Error("bukan solusi");
      return [p - q - 6 * r, 6];
    })),
  "snbt25-pk-d6s1-18": () => {
    const n = 6 * (14 / 3) - (4 + 3 + 7 + 2 + 5), xs = [4, 3, 7, 2, 5, Math.round(n)], m = modes(xs);
    if (m.length !== 1) throw new Error("modus tidak tunggal");
    return 70 / (m[0] + mean(xs));
  },
  "snbt25-pk-d6s1-19": () =>
    sufficiency(
      range(-100, 100).filter((k) => k !== 0).map((k) => k / 10),
      (u25) => u25 < 0,
      (u25) => u25 > -5,
      (u25) => u25 * 9 + u25 > 0,
    ),
  "snbt25-pk-d6s1-20": () =>
    sufficiency(
      range(-15, 15).flatMap((a) => range(-15, 15).map((b) => ({ a, b }))),
      (x) => x.a >= 0 && x.b >= 1,
      (x) => x.a <= 2 && x.b <= 3,
      (x) => (x.a + 2) ** 2 - 4 * (2 - x.b) >= 0,
    ),
  "snbt25-pk-d6s2-01": () => 6 - (2 / 5) * 10,
  "snbt25-pk-d6s2-02": () => 70 / 10 + 1,
  "snbt25-pk-d6s2-03": () => {
    const s = [5, 2, 8, 7, 6, 7, 5, 7, 2, 3].sort((a, b) => b - a);
    return 2 * s[4] - s[7];
  },
  "snbt25-pk-d6s2-05": () => {
    const op = (y: number) => (y > 0 && y < 4 ? y + 3 : y >= 4 && y < 10 ? y - 3 : y - 8);
    return pickv(op(2 * op(4)), 8, 5, 4, 2, 1);
  },
  "snbt25-pk-d6s2-06": () => {
    const h = (x: number) => 2 * x - x * x, [x1, x2] = roots2(2, 2, -4);
    return pickv(h(x1) * h(x2), -8, -2, 0, 2, 8);
  },
  "snbt25-pk-d6s2-07": () => {
    const h = (x: number) => 2 * x - x * x, [x1, x2] = roots2(2, 2, -4);
    return pickv((h(x2) - h(x1)) / (x2 - x1), -4, -3, 2, 3, 4);
  },
  "snbt25-pk-d6s2-08": () => {
    const h = (x: number) => 2 * x - x * x, [x1, x2] = roots2(2, 2, -4), k = -1 / ((h(x2) - h(x1)) / (x2 - x1));
    return pickv(2 - k * 6, -4, -2, 0, 2, 4);
  },
  "snbt25-pk-d6s2-09": () => pickv(7 - 1, 5, 6, Math.sqrt(37), 3 * Math.sqrt(5), 2 * Math.sqrt(13)),
  "snbt25-pk-d6s2-10": () => {
    const [D, E, F] = [[1, 0], [7, 4], [1, 5]];
    const s = Math.abs((E[0] - D[0]) * (F[1] - D[1]) - (F[0] - D[0]) * (E[1] - D[1])) / 2;
    return pickv(s, 30, 5 * Math.sqrt(13), 7.5 * Math.sqrt(5), 15, 12.5);
  },
  "snbt25-pk-d6s2-11": () => pickv((3 * 40) / 15, 8, 3.2 * Math.sqrt(5), (24 / 13) * Math.sqrt(13), 4, 8 / 3),
  "snbt25-pk-d6s2-12": () => {
    const g = gcdInt(12 ** 2 + 36, 24 ** 2 + 24);
    return choice([4, 6, 12, 30].map((v) => g % v === 0));
  },
  "snbt25-pk-d6s2-14": () => {
    const b = Math.acos(5 / 6), eq = (x: number, y: number) => Math.abs(x - y) < 1e-12;
    return choice([Math.sin(b) < Math.cos(b), eq(Math.sin(b), Math.sqrt(11) / 6), eq(Math.sin(Math.PI / 2 - b), 5 / 6), eq(Math.tan(b), 6 / 5)]);
  },
  "snbt25-pk-d6s2-15": () => pq(range(1, 150).map((k) => [(2 * Math.PI * (k / 100)) / 16, 3 / 16])),
  "snbt25-pk-d6s2-16": () => {
    const op = (a: number, b: number, c: number, d: number, _e: number, f: number) => a * d * f - b * c - c * d;
    return pq(range(1, 40).map((a) => [op(2, 9, 8, a, 5, 4), -45]));
  },
  "snbt25-pk-d6s2-17": () =>
    pq(range(-20, 20).map((z) => {
      const y = 4 + z, x = -1 + y - z;
      if (Math.abs(2 * x - y + z - 2) > 1e-9) throw new Error("bukan solusi");
      return [5 * x - 3 * y + 3 * z, 27];
    })),
  "snbt25-pk-d6s2-18": () => {
    const m = 6 * 3.5 - (2 + 3 + 8 + 3 + 2), xs = [2, 3, m, 8, 3, 2], mo = modes(xs);
    if (mo.length !== 1) throw new Error("modus tidak tunggal");
    return (Math.max(...xs) - Math.min(...xs) - mo[0]) * 6;
  },
  "snbt25-pk-d6s2-19": () =>
    sufficiency(
      range(-100, 100).map((k) => k / 10),
      (d) => 3000 - 500 * d > 2000,
      (d) => 3000 - 400 * d < 3000 - 600 * d,
      (d) => 3000 - 999 * d < 0,
    ),
  "snbt25-pk-d6s2-20": () =>
    sufficiency(
      range(-15, 15).flatMap((a) => range(-15, 15).map((b) => ({ a, b }))),
      (x) => x.a - x.b < 2,
      (x) => x.a + x.b === 4,
      (x) => 1 - 4 * (x.a - x.b) >= 0,
    ),
  "snbt25-pk-d7-01": () => (4 / 5) * 10 + 5,
  "snbt25-pk-d7-02": () => 5 - 3 + 5,
  "snbt25-pk-d7-03": () => {
    const s = [7, 5, 8, 6, 4, 4, 3, 3, 3, 2].sort((a, b) => a - b);
    return pickv(s[0] + 2 * s[8], 2, 7, 9, 11, 16);
  },
  "snbt25-pk-d7-05": () => {
    const op = (k: number) => (k <= 0 ? (k + 1) ** 2 : k <= 9 ? 2 - k : -((k - 7) ** 2) / 3);
    return pickv(op(1 + op(-4)), -8, -3, 4, 9, 16);
  },
  "snbt25-pk-d7-06": () => {
    const f = (x: number) => -x * x + 5 * x, [, r] = roots2(2, -2, -12).sort((a, b) => a - b);
    return pickv(f(r), -14, -2, 3, 6, 14);
  },
  "snbt25-pk-d7-07": () => {
    const f = (x: number) => -x * x + 5 * x, [p, r] = roots2(2, -2, -12);
    return pickv((f(r) - f(p)) / (r - p), -8, -4, 4, 5, 8);
  },
  "snbt25-pk-d7-08": () => {
    const f = (x: number) => -x * x + 5 * x, [p, r] = roots2(2, -2, -12), m = (f(r) - f(p)) / (r - p);
    return pickv(1 - m, -3, -2, 1, 3, 4);
  },
  "snbt25-pk-d7-09": () => pickv(8 - 2, 5, 6, 7, 8, 9),
  "snbt25-pk-d7-10": () => {
    const P = [[1, 2], [9, 2], [8, 8], [2, 8]];
    const s = P.reduce((acc, [x, y], i) => acc + x * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * y, 0);
    return pickv(Math.abs(s) / 2, 63, 56, 49, 42, 35);
  },
  "snbt25-pk-d7-11": () => pickv((3 * 42) / 42, 3, 18 / 7, 9 / 4, 2, 1),
  "snbt25-pk-d7-12": () => {
    const g = gcdInt(21 ** 2 + 84, 45 ** 2 - 30 ** 2);
    return choice([25, 35, 75, 105].map((v) => g % v === 0));
  },
  "snbt25-pk-d7-13": () => choice([36, 28, 32, 24].map((v) => !(3 * 3 + 1 < v && v < 3 ** 3))),
  "snbt25-pk-d7-14": () => {
    const x = Math.asin(6 / 7), eq = (a: number, b: number) => Math.abs(a - b) < 1e-12;
    return choice([eq(1 / Math.cos(x), 12 / 7), eq(Math.tan(x), 6 / 7), Math.tan(x) + Math.sin(x) < 12 / 7, eq(Math.sin(Math.PI / 2 - x), Math.sqrt(13) / 7)]);
  },
  "snbt25-pk-d7-15": () =>
    pq(range(1, 79).map((k) => {
      // P(0,0), Q(6,0), R(6,8), S(0,8); QR: x = 6, jadi T = (2, y)
      const T = [2, k / 10], area = (A: number[], B: number[], C: number[]) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
      return [area([0, 0], T, [0, 8]) / area([6, 0], [6, 8], T), 1 / 2];
    })),
  "snbt25-pk-d7-16": () => {
    const op = (a: number, f: number, b: number, c: number, d: number, e: number) => (a + b) * c + d * e + (b - f) * c;
    return pq(range(1, 40).filter((t) => t % 2 === 0).map((t) => [op(1, 5, 2, t, 3, 4), 12]));
  },
  "snbt25-pk-d7-17": () =>
    pq(range(-20, 20).map((x) => {
      const z = -1 - x, y = (3 - x - z) / 2;
      if (Math.abs(3 * x + 2 * y + 3 * z - 1) > 1e-9) throw new Error("bukan solusi");
      return [5 * x + 2 * y + 5 * z, -5];
    })),
  "snbt25-pk-d7-18": () => {
    const ok = range(1, 30).filter((x) => median([2, 9, 3, 1, x, 2]) === x);
    if (ok.length !== 1) throw new Error("x tidak tunggal");
    const xs = [2, 9, 3, 1, ok[0], 2];
    return Math.round(ok[0] * mean(xs) * 15);
  },
  "snbt25-pk-d7-19": () =>
    sufficiency(
      range(1, 40).flatMap((a) => range(2, 12).map((b) => ({ a, b }))),
      (x) => x.a * x.a > 6,
      (x) => x.a * x.b === 6,
      (x) => x.a * x.b ** 5 > 100,
    ),
  "snbt25-pk-d7-20": () =>
    sufficiency(
      range(1, 20).flatMap((a) => range(1, 20).map((b) => ({ a, b }))),
      (x) => x.a + 2 * x.b < 5,
      (x) => x.a === 2,
      (x) => 25 + 4 * x.a * (2 * x.b - 6) >= 0,
    ),
};

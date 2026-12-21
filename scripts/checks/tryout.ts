/**
 * Hitung ulang kunci soal paket tryout yang wajib dicek (PU kuantitatif dan analitik, PK, PM),
 * plus soal hitungan lain di paket. Setiap fungsi menghitung dari data soal, bukan menyalin kunci.
 */
import { permutations, type Checks } from "./types";
import { pickers, sufficiency, range, lcm, sum, mean, median, nPr, nCr, roots, findOne } from "./helpers";

const pu = pickers("pu");
const pk = pickers("pk");
const pm = pickers("pm");
const lip = pickers("lip");
const id = (n: number) => n.toLocaleString("id-ID");
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// ---------- PU: penalaran analitik (jadwal piket Senin = 1 ... Sabtu = 6) ----------
const NAMES = ["Fajar", "Gita", "Hana", "Irfan", "Joko", "Kirana"];
type Seat = Record<string, number>;
const piket: Seat[] = permutations([1, 2, 3, 4, 5, 6])
  .map((p) => Object.fromEntries(NAMES.map((n, i) => [n, p[i]])) as Seat)
  .filter((s) => s.Hana === s.Gita + 1 && (s.Irfan === 3 || s.Irfan === 4) && s.Joko !== 1 && s.Joko !== 6 && s.Fajar < s.Kirana);
const onDay = (s: Seat, d: number) => NAMES.find((n) => s[n] === d)!;
function only<T>(xs: T[]): T {
  const set = [...new Set(xs.map((x) => JSON.stringify(x)))];
  if (set.length !== 1) throw new Error(`jawaban tidak tunggal: ${set.join(" | ")}`);
  return JSON.parse(set[0]);
}

// ---------- PU: tabel kantin ----------
const kantin = {
  esTeh: [120, 95, 110, 130, 85],
  jus: [45, 60, 50, 40, 55],
  air: [80, 85, 90, 70, 100],
};
const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
const harga = { esTeh: 3000, jus: 7000, air: 4000 };

// ---------- PM ----------
const paketA = 65000 * 0.9;
const paketB = (gb: number) => 40000 + 3000 * Math.max(0, gb - 15);
const tabungan = (n: number) => 20000 + (n - 1) * 5000;
const totalTabungan = (n: number) => sum(range(1, n).map(tabungan));
const nilai = [...Array(3).fill(60), ...Array(7).fill(70), ...Array(10).fill(80), ...Array(4).fill(90), 100];
const taksi = (km: number) => 8000 + 4500 * Math.min(km, 10) + 3000 * Math.max(0, km - 10);

export const checks: Checks = {
  // PU kuantitatif
  "paket-01-pu-018": () => pu.pickText("paket-01-pu-018", only(piket.filter((s) => s.Gita === 1).map((s) => onDay(s, 6)))),
  "paket-01-pu-019": () => pu.pickText("paket-01-pu-019", only(piket.filter((s) => s.Gita === 2).map((s) => onDay(s, 4)))),
  "paket-01-pu-020": () => {
    const possible = new Set(piket.map((s) => onDay(s, 1)));
    return ["A", "B", "C", "D", "E"].filter((k) => possible.has(pu.textOf("paket-01-pu-020", k)));
  },
  "paket-01-pu-021": () => {
    const a = [5, 8, 14, 23, 35];
    const d = a.slice(1).map((x, i) => x - a[i]);
    return pu.pick("paket-01-pu-021", a[4] + d[3] + (d[3] - d[2]));
  },
  "paket-01-pu-022": () => {
    const a = [2];
    for (let i = 1; i <= 7; i++) a.push(i % 2 ? a[i - 1] * 3 : a[i - 1] - 3);
    if (JSON.stringify(a.slice(0, 7)) !== JSON.stringify([2, 6, 3, 9, 6, 18, 15])) throw new Error("pola tidak cocok");
    return pu.pick("paket-01-pu-022", a[7]);
  },
  "paket-01-pu-023": () => pu.pickText("paket-01-pu-023", `${32 * 2} dan ${27 * 3}`),
  "paket-01-pu-024": () => {
    const tot = HARI.map((_, i) => kantin.esTeh[i] + kantin.jus[i] + kantin.air[i]);
    const max = Math.max(...tot);
    return pu.pickText("paket-01-pu-024", HARI[findOne(range(0, 4), (i) => tot[i] === max)]);
  },
  "paket-01-pu-025": () => {
    const all = sum(kantin.esTeh) + sum(kantin.jus) + sum(kantin.air);
    return [
      mean(kantin.esTeh) === 108,
      kantin.jus[1] * harga.jus > kantin.esTeh[4] * harga.esTeh,
      kantin.air.every((x, i) => i === 0 || x > kantin.air[i - 1]),
      sum(kantin.jus) / all < 0.2,
    ];
  },
  "paket-01-pu-026": () => {
    const rev = [sum(kantin.esTeh) * harga.esTeh, sum(kantin.jus) * harga.jus, sum(kantin.air) * harga.air];
    return (Math.max(...rev) - Math.min(...rev)) / 1000;
  },
  "paket-01-pu-027": () => pu.pick("paket-01-pu-027", 400000 * 0.75 * 0.9),
  "paket-01-pu-028": () => pu.pick("paket-01-pu-028", 3 * findOne(range(1000, 100000, 1000), (x) => 3 * x + 20000 === 5 * x - 20000)),
  "paket-01-pu-029": () => pu.pick("paket-01-pu-029", 19000 - 14000),
  "paket-01-pu-030": () => {
    const x = (12 + 4) / 2, y = (12 - 4) / 2;
    return pu.pick("paket-01-pu-030", x * x - y * y);
  },

  // PK
  "paket-01-pk-001": () => pk.pick("paket-01-pk-001", 2 / 3 + 3 / 4 - 1 / 2),
  "paket-01-pk-002": () => pk.pick("paket-01-pk-002", Math.sqrt(75) - Math.sqrt(12) + Math.sqrt(27)),
  "paket-01-pk-003": () => lcm(12, 18),
  "paket-01-pk-004": () => pk.pickText("paket-01-pk-004", `${(6 * 20) / 8} hari`),
  "paket-01-pk-005": () => {
    const [r1, r2] = roots(1, -5, 6);
    return pk.pickText("paket-01-pk-005", `$(x - ${r1})(x - ${r2})$`);
  },
  "paket-01-pk-006": () => findOne(range(-50, 50), (x) => 3 * (x - 2) - 2 * (x + 1) === 4),
  "paket-01-pk-007": () => {
    const [p, q] = roots(1, -7, 10);
    return pk.pick("paket-01-pk-007", p * p + q * q);
  },
  "paket-01-pk-008": () => {
    const m = (-3 - 5) / (6 - 2), c = 5 - m * 2;
    return pk.pickText("paket-01-pk-008", `$y = ${m}x + ${c}$`);
  },
  "paket-01-pk-009": () => {
    const b = (27 - 11) / 4, a = 11 - 2 * b;
    return pk.pick("paket-01-pk-009", sum(range(0, 9).map((i) => a + i * b)));
  },
  "paket-01-pk-010": () => {
    const r = Math.cbrt(162 / 6), a = 6 / r;
    return Math.round(sum(range(0, 4).map((i) => a * r ** i)));
  },
  "paket-01-pk-011": () => pk.pickText("paket-01-pk-011", `${8 + 15 + Math.hypot(8, 15)} cm`),
  "paket-01-pk-012": () => pk.pickText("paket-01-pk-012", `${id(2 * (22 / 7) * 7 * (7 + 10))} cm²`),
  "paket-01-pk-013": () => (10 * 74 - 8 * 72) / 2,
  "paket-01-pk-014": () => {
    const d = [6, 8, 5, 9, 8, 7, 8, 6, 10, 3];
    const count = (v: number) => d.filter((x) => x === v).length;
    const modus = findOne([...new Set(d)], (v) => count(v) === Math.max(...d.map(count)));
    return [modus === 8, median(d) === 7.5, Math.max(...d) - Math.min(...d) === 8, mean(d) > median(d)];
  },
  "paket-01-pk-015": () => pk.pick("paket-01-pk-015", nPr(6, 2) + nPr(6, 3)),
  "paket-01-pk-016": () => {
    let n = 0;
    for (const a of range(1, 6)) for (const b of range(1, 6)) if (a + b > 9) n++;
    return pk.pick("paket-01-pk-016", n / 36);
  },
  "paket-01-pk-017": () => pk.pick("paket-01-pk-017", (4 * 6) / nCr(10, 2)),
  "paket-01-pk-018": () => pk.compare("paket-01-pk-018", [[3 * 2 ** 2, (3 * 2) ** 2]]),
  "paket-01-pk-019": () => pk.compare("paket-01-pk-019", range(1, 9).map((x) => [x * (10 - x), 24] as [number, number])),
  "paket-01-pk-020": () => {
    const dom = range(1, 100).flatMap((a) => range(1, 100).map((j) => ({ a: a * 1000, j: j * 1000 })));
    return sufficiency(dom, (x) => 2 * x.a + x.j === 70000, (x) => x.a - x.j === 5000, (x) => x.a);
  },

  // PM
  "paket-01-pm-001": () => pm.pick("paket-01-pm-001", paketA),
  "paket-01-pm-002": () => [paketB(20) < paketA, 65000 / 30 < 2000, near(65000 - paketB(15), 25000)],
  "paket-01-pm-003": () => findOne(range(16, 100), (x) => paketB(x) > paketA && paketB(x - 1) <= paketA),
  "paket-01-pm-004": () => pm.pick("paket-01-pm-004", tabungan(10)),
  "paket-01-pm-005": () => totalTabungan(10) / 1000,
  "paket-01-pm-006": () => pm.pick("paket-01-pm-006", findOne(range(1, 60), (n) => totalTabungan(n) >= 1e6 && totalTabungan(n - 1) < 1e6)),
  "paket-01-pm-007": () => pm.pickText("paket-01-pm-007", `${(9 * 200) / 100} m × ${(6 * 200) / 100} m`),
  "paket-01-pm-008": () => {
    const r = (2 * 200) / 100 / 2;
    return pm.pickText("paket-01-pm-008", `${id(Math.round((18 * 12 - 3.14 * r * r) * 100) / 100)} m²`);
  },
  "paket-01-pm-009": () => (2 * (18 + 12)) / 2,
  "paket-01-pm-010": () => Math.round(3.14 * 2 * 2 * 0.5 * 1000),
  "paket-01-pm-011": () => {
    const count = (v: number) => nilai.filter((x) => x === v).length;
    return pm.pick("paket-01-pm-011", findOne([60, 70, 80, 90, 100], (v) => count(v) === Math.max(...nilai.map(count))));
  },
  "paket-01-pm-012": () => Math.round(mean(nilai) * 10) / 10,
  "paket-01-pm-013": () => {
    const ganti = nilai.map((x) => (x === 100 ? 90 : x));
    return [
      median(nilai) === 80,
      nilai.filter((x) => x >= 80).length > nilai.length / 2,
      near(mean(nilai) - mean(ganti), 0.4),
      median(nilai.filter((x) => x !== 60)) !== median(nilai),
    ];
  },
  "paket-01-pm-014": () => pm.pick("paket-01-pm-014", 10 ** 4),
  "paket-01-pm-015": () => nPr(10, 4),
  "paket-01-pm-016": () => pm.pick("paket-01-pm-016", 1 - 0.9 ** 4),
  "paket-01-pm-017": () => pm.pick("paket-01-pm-017", taksi(6)),
  "paket-01-pm-018": () => taksi(16),
  "paket-01-pm-019": () => {
    const slope = taksi(12) - taksi(11), intercept = taksi(11) - 11 * slope;
    return pm.pickText("paket-01-pm-019", `$C = ${id(slope)}x + ${id(intercept)}$`);
  },
  "paket-01-pm-020": () => findOne(range(1, 100), (x) => taksi(x) === 98000),
  // ---------- LIP: hitungan dari tabel ----------
  "paket-01-lip-011": () => lip.pick("paket-01-lip-011", ((12.0 - 10.2) / 12.0) * 100),
  "paket-01-lip-015": () => lip.pickText("paket-01-lip-015", `${id(Math.round((12.0 - 8.4) * 10) / 10)} kWh`),
  "paket-01-lip-016": () => lip.pick("paket-01-lip-016", 40000 - 37000),
  "paket-01-lip-021": () => {
    const v = [20, 65, 72];
    const naik = [v[1] - v[0], v[2] - v[1]];
    if (naik[0] <= naik[1]) throw new Error("kenaikan terbesar bukan 2022 ke 2023");
    return lip.pickText("paket-01-lip-021", `2022 ke 2023, sebesar ${naik[0]} poin persen`);
  },
  "paket-01-lip-026": () =>
    lip.pickText("paket-01-lip-026", `sekitar ${id(Math.round(((36000 - 28000) / 28000) * 1000) / 10)}%`),
  "paket-01-lip-030": () => {
    const kg = 800, upah = 100000;
    const bersih = kg * 36000 - 15 * upah - (kg * 28000 - 10 * upah);
    return lip.pickText("paket-01-lip-030", `Rp${id(bersih)} lebih besar jika menjual ke koperasi`);
  },
};

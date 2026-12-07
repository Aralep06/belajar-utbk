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

export const checks: Checks = {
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

/** Alat bantu cek untuk soal asli (format opsi baku modul MMA). */
import { keyOf } from "./types";

export const opt = (...values: (number | string)[]) => Object.fromEntries(values.map((v, i) => ["ABCDE"[i], v]));
export const L = "ABCDE";
export const argmax = (xs: number[]) => xs.indexOf(Math.max(...xs));
export const argmin = (xs: number[]) => xs.indexOf(Math.min(...xs));
export const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** Huruf opsi bernilai `value` dari daftar nilai opsi A, B, C, ... */
export const pickv = (value: number | string, ...values: (number | string)[]) => keyOf(opt(...values), value);

/** Opsi P vs Q baku: A = P > Q, B = P < Q, C = P = Q, D = tidak dapat ditentukan. `cases` = semua kemungkinan [P, Q]. */
export function pq(cases: [number, number][]): string {
  const rel = new Set(cases.map(([p, q]) => (Math.abs(p - q) < 1e-9 ? "=" : p > q ? ">" : "<")));
  if (rel.size !== 1) return "D";
  return { ">": "A", "<": "B", "=": "C" }[[...rel][0] as ">"];
}

/** Opsi pilihan ganda kompleks baku: A = (1),(2),(3); B = (1),(3); C = (2),(4); D = (4); E = semua. */
export function choice(flags: boolean[]): string {
  const s = flags.map((f, i) => (f ? i + 1 : "")).join("");
  const map: Record<string, string> = { "123": "A", "13": "B", "24": "C", "4": "D", "1234": "E" };
  if (!(s in map)) throw new Error(`kombinasi ${s} tidak ada di opsi`);
  return map[s];
}

/** Bilangan pecahan sederhana untuk membandingkan hasil eksak. */
export const gcdInt = (a: number, b: number): number => (b ? gcdInt(b, a % b) : Math.abs(a));

/** Hasil hitung ulang untuk satu soal: huruf (mcq), daftar huruf (multi), angka (short), atau nilai tiap pernyataan. */
export type Expected = string | string[] | number | boolean[];
export type Checks = Record<string, () => Expected>;

/** Cari huruf opsi yang teksnya cocok dengan nilai hasil hitung. */
export function keyOf(options: Record<string, number | string>, value: number | string): string {
  const hits = Object.entries(options).filter(([, v]) => v === value || (typeof v === "number" && typeof value === "number" && Math.abs(v - value) < 1e-9));
  if (hits.length !== 1) throw new Error(`Nilai ${value} cocok dengan ${hits.length} opsi`);
  return hits[0][0];
}

/** Semua permutasi array, untuk soal penalaran analitik. */
export function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((x, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((p) => [x, ...p]));
}

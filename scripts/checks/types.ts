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

/** Ubah teks opsi angka ("Rp12.500", "$\\frac{3}{4}$", "2\\sqrt{3}", "−1,5") menjadi bilangan. */
export function parseOption(text: string): number {
  let s = text.replace(/\$/g, "").replace(/Rp/g, "").replace(/\s+/g, "").replace(/−/g, "-").replace(/%$/, "");
  while (/\d\.\d{3}(?!\d)/.test(s)) s = s.replace(/(\d)\.(\d{3})(?!\d)/, "$1$2");
  s = s.replace(/,/g, ".");
  s = s
    .replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, "(($1)/($2))")
    .replace(/\\sqrt\{([^{}]+)\}/g, "Math.sqrt($1)")
    .replace(/\\pi/g, "Math.PI")
    .replace(/\\(times|cdot)/g, "*")
    .replace(/\^\{([^{}]+)\}/g, "**($1)")
    .replace(/\^(\d)/g, "**$1")
    .replace(/(\d|\))(?=Math|\()/g, "$1*");
  if (!/^[\d.+\-*/()]*(Math\.(sqrt|PI)[\d.+\-*/()]*)*$/.test(s.replace(/Math\.(sqrt|PI)/g, ""))) throw new Error(`opsi tidak bisa dibaca: ${text}`);
  return Function(`"use strict"; return (${s});`)() as number;
}

/**
 * Data PTN dan program studi untuk target belajar: tipe, pencarian, dan pencocokan (fungsi murni).
 *
 * Target disimpan di pengaturan sebagai teks (`targetPtn` = nama PTN, `targetProdi` = "Nama (Jenjang)"),
 * jadi isian lama yang diketik bebas tetap terbaca dan sinkronisasi tidak berubah.
 */

/** Kuota tahun data, plus peminat dan kuota tahun terakhir yang tersedia (null untuk prodi baru). */
export interface AdmissionPath {
  quota: number;
  last: { year: number; applicants: number; quota: number } | null;
}

export interface Prodi {
  code: number;
  name: string;
  level: string;
  /** null = tidak dibuka lewat jalur itu */
  snbt: AdmissionPath | null;
  snbp: AdmissionPath | null;
}

export interface PtnInfo {
  code: number;
  name: string;
  kind: string;
  province: string;
  city: string;
  site: string;
  aliases: string[];
}

export interface PtnDetail extends PtnInfo {
  prodi: Prodi[];
}

export const prodiLabel = (p: Pick<Prodi, "name" | "level">) => `${p.name} (${p.level})`;

/** Keketatan dalam persen: kuota dibagi peminat pada tahun yang sama. null kalau datanya tidak ada atau peminatnya 0. */
export function selectivity(path: AdmissionPath | null): number | null {
  if (!path?.last || path.last.applicants === 0) return null;
  return (path.last.quota / path.last.applicants) * 100;
}

export const formatPercent = (n: number) => `${n.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const same = (a: string, b: string) => words(a).join(" ") === words(b).join(" ");

/**
 * Semua kata pencarian harus cocok dengan awal salah satu kata teks. Data sumber banyak menyingkat ("Pend. Kimia",
 * "Tek. Sipil"), jadi kata teks sepanjang 3 huruf ke atas yang merupakan awal kata pencarian juga dianggap cocok.
 */
export function matchesQuery(text: string, query: string): boolean {
  const t = words(text);
  return words(query).every((q) => t.some((w) => w.startsWith(q) || (w.length >= 3 && q.startsWith(w))));
}

/** Saring pilihan; yang salah satu istilahnya sama persis dengan pencarian (mis. singkatan "UI") tampil paling atas. */
export function searchOptions<T>(items: T[], query: string, terms: (item: T) => string[]): T[] {
  if (words(query).length === 0) return items;
  const hits = items.filter((x) => matchesQuery(terms(x).join(" "), query));
  const exact = (x: T) => terms(x).some((t) => same(t, query));
  return [...hits.filter(exact), ...hits.filter((x) => !exact(x))];
}

export function findPtn<T extends Pick<PtnInfo, "name" | "aliases">>(list: T[], value: string): T | undefined {
  if (!value.trim()) return undefined;
  return list.find((p) => same(p.name, value)) ?? list.find((p) => p.aliases.some((a) => same(a, value)));
}

/** Cocokkan label lengkap; nama tanpa jenjang (isian lama) diterima hanya kalau menunjuk tepat satu prodi. */
export function findProdi(list: Prodi[], value: string): Prodi | undefined {
  if (!value.trim()) return undefined;
  const exact = list.find((p) => prodiLabel(p) === value);
  if (exact) return exact;
  const byName = list.filter((p) => same(prodiLabel(p), value) || same(p.name, value));
  return byName.length === 1 ? byName[0] : undefined;
}

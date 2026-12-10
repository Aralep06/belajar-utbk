/**
 * Sumber soal dari pihak luar. Soal yang tidak punya `source` ditulis sendiri untuk web ini.
 * Kredit dan lisensi ditampilkan di pembahasan setiap soal, di halaman Soal SNBT, dan di halaman Tentang.
 */
export interface SourceDef {
  id: string;
  /** judul singkat untuk label di soal */
  label: string;
  title: string;
  author: string;
  url: string;
  license: string;
  /** penjelasan asal soal dan status kunci jawaban */
  note: string;
}

export const SOURCES = [
  {
    id: "mma-snbt-2025",
    label: "Soal SNBT 2025 · Modul MMA",
    title: "Modul MMA SNBT 2025",
    author: "Tim Mangkuk Mi Ayam",
    url: "https://linktr.ee/MangkukMieAyam",
    license: "CC BY-NC 4.0 untuk pengetikan dan tata letak",
    note:
      "Soal UTBK-SNBT 2025 yang dikumpulkan ulang dari ingatan peserta, bukan rilis resmi SNPMB. " +
      "Naskah soal milik penyelenggara resmi. Kunci jawaban tidak resmi.",
  },
] as const satisfies readonly SourceDef[];

export type SourceId = (typeof SOURCES)[number]["id"];
export const SOURCE_IDS = SOURCES.map((s) => s.id) as [SourceId, ...SourceId[]];

export function getSource(id: string): SourceDef | undefined {
  return SOURCES.find((s) => s.id === id);
}

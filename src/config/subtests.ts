/**
 * SATU-SATUNYA sumber data subtes, sub-bagian, dan daftar topik.
 * Komponen, skrip validasi, dan tes membaca dari file ini. Jangan menulis
 * jumlah soal, waktu, atau nama subtes langsung di komponen.
 *
 * Acuan: format UTBK-SNBT 2027 (paparan SNPMB Desember 2026): Literasi dalam Bahasa
 * Indonesia diganti Literasi Ilmu Pengetahuan (30 soal). SNPMB tidak menyebut waktu per
 * subtes, jadi waktunya mengikuti format 2026 (total tetap 195 menit). Perbarui file ini
 * saja kalau SNPMB mengubah komposisi subtes.
 */

export const SUBTEST_IDS = ["pu", "ppu", "pbm", "pk", "lip", "lbe", "pm"] as const;

/** Format ujian yang diikuti latihan dan tryout. */
export const EXAM_FORMAT = "UTBK-SNBT 2027";
export type SubtestId = (typeof SUBTEST_IDS)[number];

export type SubtestGroup = "TPS" | "Literasi";

/** fundamental = prasyarat, materi = topik level UTBK */
export const TOPIC_KINDS = ["fundamental", "materi"] as const;
export type TopicKind = (typeof TOPIC_KINDS)[number];

export interface SectionDef {
  id: string;
  title: string;
  questions: number;
  minutes: number;
}

export interface TopicDef {
  /** slug unik di dalam subtes, dipakai di URL dan field `topic` soal */
  slug: string;
  title: string;
  kind: TopicKind;
  /** wajib untuk subtes yang punya sub-bagian (PU): bagian tempat topik ini diuji */
  section?: string;
}

export interface SubtestDef {
  id: SubtestId;
  name: string;
  shortName: string;
  group: SubtestGroup;
  questions: number;
  minutes: number;
  /** bahasa teks soal; pembahasan selalu bahasa Indonesia */
  questionLanguage: "id" | "en";
  skills: string[];
  sections?: SectionDef[];
  topics: TopicDef[];
}

const f = (slug: string, title: string, section?: string): TopicDef => ({
  slug,
  title,
  kind: "fundamental",
  section,
});
const m = (slug: string, title: string, section?: string): TopicDef => ({
  slug,
  title,
  kind: "materi",
  section,
});

export const SUBTESTS: readonly SubtestDef[] = [
  {
    id: "pu",
    name: "Penalaran Umum",
    shortName: "PU",
    group: "TPS",
    questions: 30,
    minutes: 30,
    questionLanguage: "id",
    skills: [
      "Menarik simpulan logis dari premis (deduktif)",
      "Menemukan pola, generalisasi, dan sebab-akibat (induktif)",
      "Bernalar dengan angka, tabel, dan grafik (kuantitatif)",
    ],
    sections: [
      { id: "induktif", title: "Penalaran Induktif", questions: 10, minutes: 10 },
      { id: "deduktif", title: "Penalaran Deduktif", questions: 10, minutes: 10 },
      { id: "kuantitatif", title: "Penalaran Kuantitatif", questions: 10, minutes: 10 },
    ],
    topics: [
      f("pernyataan-negasi", "Pernyataan dan negasi", "deduktif"),
      f("kata-hubung-logika", "Konjungsi, disjungsi, implikasi, biimplikasi", "deduktif"),
      f("ekuivalensi-kontraposisi", "Ekuivalensi dan kontraposisi", "deduktif"),
      f("kuantor", "Kuantor dan negasinya", "deduktif"),
      f("diagram-venn-silogisme", "Diagram Venn untuk menguji silogisme", "deduktif"),
      m("modus-ponens-tollens", "Modus ponens dan modus tollens", "deduktif"),
      m("silogisme", "Silogisme", "deduktif"),
      m("menilai-simpulan", "Menilai simpulan: pasti benar, mungkin, pasti salah", "deduktif"),
      m("penalaran-analitik", "Penalaran analitik: urutan, posisi, jadwal", "deduktif"),
      m("pola-analogi", "Pola dan analogi", "induktif"),
      m("generalisasi", "Generalisasi dari data atau teks", "induktif"),
      m("sebab-akibat", "Hubungan sebab-akibat", "induktif"),
      m("memperkuat-memperlemah", "Memperkuat atau memperlemah argumen", "induktif"),
      m("pola-bilangan", "Pola bilangan", "kuantitatif"),
      m("tabel-grafik", "Membaca tabel dan grafik", "kuantitatif"),
      m("perbandingan-persen", "Perbandingan dan persen", "kuantitatif"),
      m("aljabar-dua-variabel", "Aljabar sederhana dua variabel", "kuantitatif"),
    ],
  },
  {
    id: "ppu",
    name: "Pengetahuan dan Pemahaman Umum",
    shortName: "PPU",
    group: "TPS",
    questions: 20,
    minutes: 15,
    questionLanguage: "id",
    skills: [
      "Memahami makna kata dan hubungan antarkata",
      "Menguasai imbuhan, frasa, dan kata hubung",
      "Menyimpulkan aturan bahasa dari data kebahasaan",
    ],
    topics: [
      f("kelas-kata", "Kelas kata"),
      f("imbuhan", "Imbuhan dan fungsinya"),
      f("kata-dasar", "Kata dasar"),
      f("kata-baku", "Kata baku dan tidak baku"),
      m("makna-kata", "Makna kata dan makna sesuai konteks"),
      m("relasi-makna", "Relasi makna"),
      m("analogi-kata", "Hubungan dan analogi antarkata"),
      m("kata-hubung", "Kata hubung"),
      m("frasa", "Kelompok kata atau frasa"),
      m("bahasa-buatan", "Bahasa buatan"),
    ],
  },
  {
    id: "pbm",
    name: "Pemahaman Bacaan dan Menulis",
    shortName: "PBM",
    group: "TPS",
    questions: 20,
    minutes: 25,
    questionLanguage: "id",
    skills: [
      "Menerapkan EYD Edisi V dan kata baku",
      "Menyunting kalimat agar efektif",
      "Menjaga kepaduan paragraf",
    ],
    topics: [
      f("unsur-kalimat", "Unsur kalimat (S-P-O-Pel-K)"),
      f("jenis-kalimat", "Jenis kalimat"),
      f("struktur-paragraf", "Struktur paragraf"),
      m("eyd-huruf-kapital", "EYD V: huruf kapital"),
      m("eyd-tanda-baca", "EYD V: tanda baca"),
      m("penulisan-di", "Kata depan dan awalan di-"),
      m("kata-baku", "Kata baku"),
      m("kalimat-efektif", "Kalimat efektif"),
      m("diksi-mubazir", "Kata salah pakai dan kata mubazir"),
      m("kepaduan-paragraf", "Kohesi, koherensi, dan kalimat sumbang"),
      m("menyusun-kalimat", "Menyisipkan, melengkapi, dan mengurutkan kalimat"),
    ],
  },
  {
    id: "pk",
    name: "Pengetahuan Kuantitatif",
    shortName: "PK",
    group: "TPS",
    questions: 20,
    minutes: 20,
    questionLanguage: "id",
    skills: [
      "Menguasai konsep dasar aljabar, geometri, dan statistika",
      "Menghitung cepat dan tepat",
      "Menilai perbandingan kuantitas dan kecukupan data",
    ],
    topics: [
      f("operasi-bilangan", "Bilangan bulat, pecahan, desimal, persen"),
      f("pangkat-akar", "Pangkat dan akar"),
      f("fpb-kpk", "FPB dan KPK"),
      f("perbandingan", "Perbandingan senilai dan berbalik nilai"),
      f("aljabar-dasar", "Aljabar dasar: pemfaktoran dan substitusi"),
      m("persamaan-linear", "Persamaan, pertidaksamaan linear, dan SPLDV"),
      m("persamaan-kuadrat", "Persamaan kuadrat"),
      m("fungsi-garis", "Fungsi, grafik, gradien, dan persamaan garis"),
      m("barisan-deret", "Barisan dan deret"),
      m("geometri-bidang", "Geometri bidang"),
      m("geometri-ruang-koordinat", "Bangun ruang dan koordinat"),
      m("statistika", "Statistika"),
      m("kaidah-pencacahan", "Kaidah pencacahan"),
      m("peluang", "Peluang"),
      m("perbandingan-kuantitas", "Perbandingan kuantitas P vs Q"),
      m("kecukupan-data", "Kecukupan data"),
    ],
  },
  {
    id: "lip",
    name: "Literasi Ilmu Pengetahuan",
    shortName: "LIP",
    group: "Literasi",
    questions: 30,
    minutes: 42.5,
    questionLanguage: "id",
    skills: [
      "Menjelaskan fenomena alam dan sosial dengan konsep ilmiah",
      "Menilai rancangan penyelidikan dan menafsirkan data sebagai bukti",
      "Menarik simpulan dan menilai klaim berdasarkan bukti",
    ],
    topics: [
      f("metode-ilmiah", "Metode ilmiah: pertanyaan, hipotesis, dan variabel"),
      f("membaca-data", "Membaca tabel dan grafik ilmiah"),
      f("korelasi-kausalitas", "Korelasi, sebab-akibat, dan kekuatan bukti"),
      m("menjelaskan-fenomena", "Menjelaskan fenomena secara ilmiah"),
      m("merancang-penyelidikan", "Merancang dan mengevaluasi penyelidikan"),
      m("menafsirkan-data", "Menafsirkan data dan bukti"),
      m("simpulan-bukti", "Menarik simpulan berdasarkan bukti"),
      m("menilai-klaim", "Menilai klaim dan argumen"),
      m("menerapkan-konteks", "Menerapkan informasi pada situasi baru"),
    ],
  },
  {
    id: "lbe",
    name: "Literasi Bahasa Inggris",
    shortName: "LBE",
    group: "Literasi",
    questions: 20,
    minutes: 20,
    questionLanguage: "en",
    skills: [
      "Memahami ide pokok dan detail teks bahasa Inggris",
      "Menarik inferensi dan memahami kosakata dalam konteks",
      "Mengenali tujuan, nada, dan organisasi teks",
    ],
    topics: [
      f("academic-vocabulary", "Kosakata akademik"),
      f("tenses-sentence-structure", "Tenses dan struktur kalimat"),
      f("transition-words", "Transition words"),
      m("main-idea", "Main idea"),
      m("specific-detail", "Specific detail"),
      m("inference", "Inference"),
      m("vocabulary-in-context", "Vocabulary in context"),
      m("reference", "Reference"),
      m("authors-purpose", "Author's purpose"),
      m("tone-attitude", "Tone and attitude"),
      m("paragraph-organization", "Organisasi paragraf"),
      m("supported-statements", "Pernyataan didukung atau tidak didukung teks"),
    ],
  },
  {
    id: "pm",
    name: "Penalaran Matematika",
    shortName: "PM",
    group: "Literasi",
    questions: 20,
    minutes: 42.5,
    questionLanguage: "id",
    skills: [
      "Mengubah masalah sehari-hari menjadi model matematika",
      "Menyelesaikan soal berbasis stimulus",
      "Menafsirkan data dan ketidakpastian",
    ],
    topics: [
      f("model-matematika", "Soal cerita ke model matematika"),
      f("satuan-konversi", "Satuan dan konversi"),
      f("persen-rasio-skala", "Persen, rasio, skala, dan kecepatan"),
      m("bilangan-kontekstual", "Diskon, bunga, pajak, dan cicilan"),
      m("aljabar-kontekstual", "Aljabar kontekstual"),
      m("barisan-deret-kontekstual", "Barisan dan deret dalam konteks"),
      m("geometri-pengukuran", "Geometri dan pengukuran"),
      m("statistika-grafik", "Statistika dan membaca grafik"),
      m("peluang-pencacahan", "Peluang dan kaidah pencacahan"),
    ],
  },
];

/**
 * Subtes yang sudah dihapus dari format, hanya untuk menamai hasil lama (riwayat tryout) yang masih
 * tersimpan di progres pengguna. Tidak dipakai untuk latihan atau tryout baru.
 */
export const RETIRED_SUBTESTS: Readonly<Record<string, { name: string; shortName: string }>> = {
  lbi: { name: "Literasi dalam Bahasa Indonesia (format 2026)", shortName: "LBI" },
};

/** Nama subtes untuk tampilan, termasuk subtes lama di riwayat; ID tak dikenal dikembalikan apa adanya. */
export function subtestLabel(id: string, short = false): string {
  const s = SUBTESTS.find((x) => x.id === id) ?? RETIRED_SUBTESTS[id];
  return s ? (short ? s.shortName : s.name) : id;
}

/** Subtes fokus bawaan (bisa diubah pengguna di Pengaturan). */
export const DEFAULT_FOCUS_SUBTESTS: readonly SubtestId[] = ["pu", "lbe"];

export function isSubtestId(value: string): value is SubtestId {
  return (SUBTEST_IDS as readonly string[]).includes(value);
}

export function getSubtest(id: SubtestId): SubtestDef {
  const s = SUBTESTS.find((x) => x.id === id);
  if (!s) throw new Error(`Subtes tidak dikenal: ${id}`);
  return s;
}

export function getTopic(subtest: SubtestId, slug: string): TopicDef | undefined {
  return getSubtest(subtest).topics.find((t) => t.slug === slug);
}

export function topicsByKind(subtest: SubtestId, kind: TopicKind): TopicDef[] {
  return getSubtest(subtest).topics.filter((t) => t.kind === kind);
}

/** Rata-rata detik per soal, dihitung dari konfigurasi. */
export function secondsPerQuestion(s: Pick<SubtestDef, "questions" | "minutes">): number {
  return (s.minutes * 60) / s.questions;
}

export function totalQuestions(list: readonly SubtestDef[] = SUBTESTS): number {
  return list.reduce((n, s) => n + s.questions, 0);
}

export function totalMinutes(list: readonly SubtestDef[] = SUBTESTS): number {
  return list.reduce((n, s) => n + s.minutes, 0);
}

/** Format menit untuk tampilan, misalnya 42,5 menit. */
export function formatMinutes(minutes: number): string {
  return `${minutes.toLocaleString("id-ID")} menit`;
}

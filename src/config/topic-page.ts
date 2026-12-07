/**
 * Urutan bagian halaman topik (tetap). Empat bagian pertama ditulis di MDX sebagai
 * judul `## <title>` persis; bagian latihan ditambahkan otomatis oleh halaman.
 */
export const TOPIC_SECTIONS = [
  { id: "konsep-inti", title: "Konsep inti", inMdx: true },
  { id: "contoh-soal", title: "Contoh soal", inMdx: true },
  { id: "trik-dan-jebakan", title: "Trik dan jebakan", inMdx: true },
  { id: "ringkasan", title: "Ringkasan", inMdx: true },
  { id: "latihan-topik", title: "Latihan topik", inMdx: false },
] as const;

export const MIN_EXAMPLES_PER_TOPIC = 2;

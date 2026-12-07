# Belajar UTBK: panduan proyek

Web belajar UTBK-SNBT berbahasa Indonesia untuk siswa kelas 12 yang menyiapkan UTBK 2027.
Tiga pilar: materi fundamental, pembahasan materi per topik, dan latihan soal (per topik,
per subtes berwaktu, tryout lengkap). Subtes fokus pengguna: **PU** dan **LBE**.

Nama web ada di `src/config/site.ts` (`SITE_NAME`). Jangan menulis nama web di tempat lain.

## Teknologi

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, materi MDX, soal JSON divalidasi Zod 4,
KaTeX untuk rumus, Vitest untuk tes. Tanpa backend, tanpa login; progres di localStorage
(selalu dibungkus try/catch) plus ekspor/impor JSON. Target deploy: Vercel.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan di http://localhost:3000 |
| `npm run build` | build produksi |
| `npm run validate` | cek semua konten di `content/` (skema, ID unik, topik, stimulus, kunci, komposisi tryout) |
| `npm test` | tes Vitest |
| `npm run typecheck` / `npm run lint` | cek tipe / ESLint |

Di akhir setiap fase: jalankan build, validate, dan tes; perbaiki semua error; commit;
tulis ringkasan; lalu **berhenti dan tunggu konfirmasi pengguna**.

## Format acuan: UTBK-SNBT 2026

Dipakai sampai SNPMB merilis ketentuan 2027 (informasi SNPMB 2027 dijadwalkan 14 Desember 2026;
komposisi bisa berubah, mis. "literasi ilmu pengetahuan" di posisi literasi bahasa Indonesia).

**Semua data subtes hanya berasal dari `src/config/subtests.ts`**: ID, nama, kelompok, jumlah soal,
waktu, kemampuan yang diuji, sub-bagian PU, dan daftar topik. Komponen dan skrip tidak boleh
menulis angka atau nama subtes sendiri. Untuk mengubah format ujian, ubah file itu saja lalu
jalankan `npm test` dan `npm run validate`.

PU: 30 soal / 30 menit dalam tiga sub-bagian berurutan induktif, deduktif, kuantitatif
(masing-masing 10 soal / 10 menit). Total tryout: 7 subtes, 160 soal, 195 menit.

## Struktur folder

```
src/config/site.ts          nama web, tanggal UTBK perkiraan (20 April 2027, berlabel "perkiraan")
src/config/subtests.ts      satu-satunya sumber data subtes dan topik
src/lib/schema.ts           skema Zod: Question, Stimulus, Tryout, frontmatter MDX
src/lib/grading.ts          penilaian keempat tipe soal + parser isian angka
src/lib/content/validate.ts logika validasi konten (dipakai skrip dan tes)
scripts/validate.ts         `npm run validate`
tests/                      tes Vitest
content/<subtes>/fundamental/*.mdx   materi prasyarat
content/<subtes>/materi/*.mdx        topik level UTBK
content/<subtes>/soal/*.json         array Question untuk latihan topik/subtes
content/stimulus/*.json              array Stimulus (teks/data yang dipakai beberapa soal)
content/tryout/paket-01.json         paket tryout
```

## Skema data

Lihat `src/lib/schema.ts` untuk definisi lengkap. Ringkasnya:

```ts
type Question = {
  id: string;            // huruf kecil-angka-tanda hubung, unik di seluruh konten, mis. "pk-barisan-007"
  subtest: SubtestId;    // harus sama dengan folder tempat file soal disimpan
  topic: string;         // slug yang terdaftar di subtes itu pada subtests.ts
  difficulty: 1 | 2 | 3; // mudah | sedang | sulit
  type: "mcq" | "multi" | "true-false" | "short";
  stimulusId?: string;   // harus ada di content/stimulus dan bersubtes sama
  prompt: string;        // Markdown + LaTeX
  options?: { key: "A"|"B"|"C"|"D"|"E"; text: string }[];
  statements?: { text: string; correct: boolean }[];
  answer?: string | string[] | number;
  explanation: string;   // pembahasan langkah demi langkah
  whyWrong?: Record<string, string>;
};
type Stimulus = { id: string; subtest: SubtestId; title?: string; body: string };
```

Aturan kunci per tipe (dicek Zod):
- `mcq`: ≥2 opsi, `answer` satu huruf yang ada di opsi.
- `multi`: ≥3 opsi, `answer` array ≥2 huruf (lebih dari satu benar), tidak semua opsi.
- `true-false`: ≥2 `statements`, tanpa `answer` dan `options` (kunci di `statements[].correct`).
- `short`: `answer` berupa angka, tanpa opsi.
- Opsi berurutan mulai A. `whyWrong` hanya boleh berisi opsi yang salah.
- Objek strict: field yang tidak dikenal ditolak.

Penilaian (`src/lib/grading.ts`): soal multi-bagian benar hanya jika semua bagian benar.
Bagian = tiap opsi untuk `multi` (dipilih/tidak dipilih dengan tepat) dan tiap pernyataan untuk
`true-false`. Isian menerima koma atau titik desimal dan mengabaikan spasi.

Frontmatter MDX: `title`, `topic` (slug terdaftar), `kind` (`fundamental` | `materi`, harus sama
dengan folder dan dengan konfigurasi), `summary` opsional.

## Perubahan dari spesifikasi awal

- Daftar topik tiap subtes disimpan di `subtests.ts` (field `topics`) supaya tetap satu sumber.
  Topik PU punya field `section` yang menunjuk sub-bagian.
- Paket tryout menyimpan soal langsung di dalam paket:
  `{ id, title, subtests: [{ subtest, questions: Question[] }] }`. Urutan subtes harus sama dengan
  konfigurasi; soal PU harus berurutan induktif → deduktif → kuantitatif sesuai `section` topiknya.
- ID soal unik di seluruh konten, termasuk tryout.
- `multi` diwajibkan punya ≥2 jawaban benar, sesuai definisi "lebih dari satu jawaban benar".

## Aturan konten (wajib)

1. **Orisinal.** Semua materi, bacaan, dan soal ditulis sendiri. Jangan menyalin dari bimbel, buku,
   situs berita, atau bank soal. Gaya, format, dan tingkat kesulitan boleh meniru UTBK.
2. **Akurat.** Setiap mcq hanya punya satu jawaban benar. Untuk PK, PM, dan PU kuantitatif, hitung
   ulang jawaban dengan skrip Node sebelum disimpan. Soal logika: simpulan harus benar-benar mengikuti
   premis dan tidak ambigu. Kalau ragu, buang soalnya.
3. **Pembahasan lengkap:** langkah demi langkah, plus alasan singkat kenapa tiap opsi lain salah (`whyWrong`).
4. **Bertingkat:** sekitar 30% mudah, 50% sedang, 20% sulit.
5. **Konteks Indonesia:** nama, tempat, rupiah, situasi yang dekat dengan siswa.
6. **Bahasa:** konten Indonesia mengikuti EYD Edisi V. Teks LBE memakai bahasa Inggris natural;
   pembahasan LBE berbahasa Indonesia (kutipan kalimat teks boleh tetap bahasa Inggris).
7. **Visual:** SVG atau tabel buatan sendiri untuk geometri, grafik, dan data. Tanpa gambar internet.
8. **Jumlah awal:** minimal 10 soal latihan per topik dan 1 paket tryout 160 soal sesuai konfigurasi.
9. **Bukan situs resmi:** halaman Tentang menyatakan web ini bukan situs resmi SNPMB; tanpa logo SNPMB
   atau kementerian.
10. **Skor:** tampilkan persentase benar dan estimasi berbobot kesulitan dengan label
    "Estimasi, bukan skor IRT resmi UTBK". Jangan mengonversi ke skala skor UTBK.

Halaman topik selalu berurutan: konsep inti → ≥2 contoh soal dengan pembahasan → trik dan jebakan →
ringkasan/kartu rumus → latihan topik.

Peta materi LBI: variasikan tema bacaan (sains, sosial, ekonomi, budaya, sastra). Soal PM berbasis
stimulus: satu konteks untuk 2–4 soal, campuran mcq, benar-salah, dan isian.

## Rencana fase

- **Fase 0 (selesai):** proyek, git, CLAUDE.md, konfigurasi subtes, skema Zod, skrip validasi, tes dasar.
- **Fase 1 (selesai):** layout, navigasi, dashboard, halaman subtes dan topik, komponen keempat tipe soal,
  MDX + KaTeX, penyimpanan progres, pengaturan.
- **Fase 2:** konten lengkap PU (standar kualitas; tunggu review).
- **Fase 3:** konten subtes lain, satu per satu: LBE → PK → PM → LBI → PBM → PPU.
- **Fase 4:** latihan berwaktu, diagnostik, tryout, hasil, bank kesalahan, rencana belajar.
- **Fase 5:** dark mode, aksesibilitas, performa, PWA opsional, panduan deploy Vercel di README.

## Catatan Fase 1

- MDX materi dirender di server (`next-mdx-remote/rsc` + remark-math + rehype-katex). Komponen MDX yang
  tersedia: `<Contoh judul>`, `<Pembahasan>` (dilipat), `<Trik>`, `<Jebakan>`, `<Catatan>`, `<KartuRumus>`.
- Halaman topik wajib berisi judul `## Konsep inti`, `## Contoh soal`, `## Trik dan jebakan`, `## Ringkasan`
  berurutan dan minimal dua `<Contoh>`; urutannya ada di `src/config/topic-page.ts` dan dicek `npm run validate`.
- Di MDX, daftar opsi A–E dipisah baris kosong (baris berturutan akan digabung jadi satu paragraf).
- Teks soal (Markdown + LaTeX) dirender di klien dengan `react-markdown`. Bundel halaman topik ±130 kB; bisa
  dioptimalkan di Fase 5 dengan pre-render Markdown di server.
- Progres: `src/lib/progress/model.ts` (fungsi murni + skema Zod, dites), `store.ts` (localStorage dengan
  try/catch, `useSyncExternalStore`), kunci `belajar-utbk:v1` di `keys.ts`. Setiap jawaban dicatat per ID soal
  beserta mode (`topik`, `subtes`, `tryout`, `diagnostik`, `ulang`), jadi bank kesalahan dan bookmark di Fase 4
  tinggal membaca data yang sudah ada.
- Progres topik = (materi ditandai dibaca + soal yang pernah benar) / (1 + jumlah soal).
- Tema: `system`/`light`/`dark` di pengaturan; kelas `dark` di `<html>` dipasang skrip sebelum render.
- Halaman Fase 4 (`/tryout`, `/rencana`, `/bank-kesalahan`, `/bookmark`, `/latihan/[id]`,
  `/subtes/[id]/diagnostik`) sementara berisi penanda "dibangun di Fase 4".
- Contoh konten: `pu/fundamental/pernyataan-negasi` (5 soal). Di Fase 2 ditambah sampai minimal 10 soal.

## Halaman (target)

`/`, `/subtes/[id]`, `/subtes/[id]/[topik]`, `/subtes/[id]/diagnostik`, `/latihan/[id]`,
`/tryout`, `/tryout/[paket]`, `/tryout/[paket]/hasil`, `/rencana`, `/bank-kesalahan`,
`/bookmark`, `/pengaturan`, `/tentang`.

## Desain

Bersih dan tenang, nyaman untuk belajar lama; teks bacaan besar dengan lebar baris nyaman.
Identitas visual sendiri, bukan template generik. Mode ujian menyembunyikan navigasi.
Mobile-first, dark mode, bisa dipakai dengan keyboard. Rencana belajar, ringkasan materi,
dan kartu rumus rapi saat dicetak (print stylesheet).

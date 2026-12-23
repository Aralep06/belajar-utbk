# Belajar UTBK: panduan proyek

Web belajar UTBK-SNBT berbahasa Indonesia untuk siswa kelas 12 yang menyiapkan UTBK 2027.
Tiga pilar: materi fundamental, pembahasan materi per topik, dan latihan soal (per topik,
per subtes berwaktu, tryout lengkap). Subtes fokus pengguna: **PU** dan **LBE**.

Nama web ada di `src/config/site.ts` (`SITE_NAME`). Jangan menulis nama web di tempat lain.

## Teknologi

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4, materi MDX, soal JSON divalidasi Zod 4,
KaTeX untuk rumus, Vitest untuk tes. Target deploy: Vercel.

**Perubahan keputusan (Fathir, 2026-12-11):** web tidak lagi "tanpa backend, tanpa login". Ada akun
(Better Auth + Postgres Neon + Drizzle ORM) dan mode tamu. Progres tetap local-first di localStorage
(selalu dibungkus try/catch, plus ekspor/impor JSON); untuk pengguna yang masuk, progres disinkronkan ke
database. Lihat bagian **Autentikasi** di bawah dan `docs/setup-auth.md`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan di http://localhost:3000 |
| `npm run build` | build produksi |
| `npm run validate` | cek semua konten di `content/` (skema, ID unik, topik, stimulus, kunci, komposisi tryout), lalu `npm run verify` |
| `npm run verify` | hitung ulang kunci soal hitungan dan penalaran analitik (`scripts/checks/<subtes>.ts`) |
| `npm test` | tes Vitest |
| `npm run typecheck` / `npm run lint` | cek tipe / ESLint |
| `npm run db:generate` | buat file migrasi di `drizzle/` setelah `src/db/schema.ts` diubah |
| `npm run db:migrate` | terapkan migrasi ke database `DATABASE_URL` (membaca `.env.local`) |
| `npm run db:studio` | lihat isi database (Drizzle Studio) |
| `npm run auth:generate` | buat ulang `src/db/auth-schema.ts` dari konfigurasi Better Auth |

Di akhir setiap fase: jalankan build, validate, dan tes; perbaiki semua error; commit;
tulis ringkasan; lalu **berhenti dan tunggu konfirmasi pengguna**.

## Format acuan: UTBK-SNBT 2027

Sesuai paparan SNPMB Desember 2026 (keputusan Fathir, 2026-12-21): Literasi dalam Bahasa Indonesia (LBI) **dihapus**
dan diganti **Literasi Ilmu Pengetahuan** (LIP, ID `lip`, 30 soal). LBE bernama "Literasi Bahasa Inggris". Subtes lain
tetap. SNPMB belum menyebut waktu per subtes, jadi pembagian waktu 2026 dipakai (LIP 42,5 menit, total 195 menit).
Nama format untuk tampilan ada di `EXAM_FORMAT` (`subtests.ts`).

**Semua data subtes hanya berasal dari `src/config/subtests.ts`**: ID, nama, kelompok, jumlah soal,
waktu, kemampuan yang diuji, sub-bagian PU, dan daftar topik. Komponen dan skrip tidak boleh
menulis angka atau nama subtes sendiri. Untuk mengubah format ujian, ubah file itu saja lalu
jalankan `npm test` dan `npm run validate`.

PU: 30 soal / 30 menit dalam tiga sub-bagian berurutan induktif, deduktif, kuantitatif
(masing-masing 10 soal / 10 menit). Total tryout: 7 subtes, 160 soal, 195 menit.

## Struktur folder

```
src/config/site.ts          nama web, URL production, kontak, tanggal versi legal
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
content/asli/<bank>.json             soal asli dari sumber luar, per subtes, dikelompokkan per sesi
src/config/sources.ts                daftar sumber luar beserta kredit dan lisensinya
src/auth/                   semua kode autentikasi (Better Auth)
src/db/                     koneksi Drizzle + skema database
drizzle/                    file migrasi SQL
docs/setup-auth.md          panduan Neon, rahasia, Google OAuth, migrasi, Vercel
docs/uji-manual.md          checklist uji manual autentikasi (jalankan setelah deploy)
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

1. **Orisinal.** Semua materi, bacaan, soal latihan topik, dan tryout ditulis sendiri. Jangan menyalin dari bimbel,
   buku, situs berita, atau bank soal. Gaya, format, dan tingkat kesulitan boleh meniru UTBK.
   **Pengecualian (keputusan Fathir, 2026-12-10):** soal asli UTBK-SNBT 2025 dari Modul MMA SNBT 2025
   (Tim Mangkuk Mi Ayam, https://linktr.ee/MangkukMieAyam, ketikan berlisensi CC BY-NC 4.0) boleh disalin ke
   `content/asli/` dengan kredit (`source` + `sourceRef`). Web harus tetap nonkomersial. Pembahasan dan `whyWrong`
   tetap ditulis sendiri; kunci dari modul tidak resmi, jadi selalu dicek ulang dan soal yang ragu dibuang.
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

Peta materi LIP: seimbangkan teks saintek dan soshum, dan variasikan jenis bukti (percobaan, survei, data). Soal PM berbasis
stimulus: satu konteks untuk 2–4 soal, campuran mcq, benar-salah, dan isian.

## Rencana fase

- **Fase 0 (selesai):** proyek, git, CLAUDE.md, konfigurasi subtes, skema Zod, skrip validasi, tes dasar.
- **Fase 1 (selesai):** layout, navigasi, dashboard, halaman subtes dan topik, komponen keempat tipe soal,
  MDX + KaTeX, penyimpanan progres, pengaturan.
- **Fase 2 (selesai):** konten lengkap PU (standar kualitas).
- **Fase 3 (selesai):** konten subtes lain, satu per satu: LBE → PK → PM → LBI → PBM → PPU.
- **Fase 4 (selesai):** latihan berwaktu, diagnostik, tryout, hasil, bank kesalahan, rencana belajar.
- **Fase 5 (selesai):** dark mode, aksesibilitas, performa, PWA, panduan deploy Vercel di README.

## Catatan Fase 1

- MDX materi dirender di server (`next-mdx-remote/rsc` + remark-math + rehype-katex). Komponen MDX yang
  tersedia: `<Contoh judul>`, `<Pembahasan>` (dilipat), `<Trik>`, `<Jebakan>`, `<Catatan>`, `<KartuRumus>`.
- Halaman topik wajib berisi judul `## Konsep inti`, `## Contoh soal`, `## Trik dan jebakan`, `## Ringkasan`
  berurutan dan minimal dua `<Contoh>`; urutannya ada di `src/config/topic-page.ts` dan dicek `npm run validate`.
- Di MDX, daftar opsi A–E dipisah baris kosong (baris berturutan akan digabung jadi satu paragraf).
- Teks soal (Markdown + LaTeX) dirender menjadi HTML saat build (lihat Catatan Fase 5).
- Progres: `src/lib/progress/model.ts` (fungsi murni + skema Zod, dites), `store.ts` (localStorage dengan
  try/catch, `useSyncExternalStore`), kunci per mode di `keys.ts` (lihat Fase D autentikasi). Setiap jawaban dicatat per ID soal
  beserta mode (`topik`, `subtes`, `tryout`, `diagnostik`, `ulang`), jadi bank kesalahan dan bookmark di Fase 4
  tinggal membaca data yang sudah ada.
- Progres topik = (materi ditandai dibaca + soal yang pernah benar) / (1 + jumlah soal).
- Tema: `system`/`light`/`dark` di pengaturan; kelas `dark` di `<html>` dipasang skrip sebelum render.

## Catatan Fase 2 (standar konten)

- PU lengkap: 17 topik (5 fundamental, 12 topik UTBK), 170 soal, masing-masing 10 soal dengan sebaran
  3 mudah / 5 sedang / 2 sulit. Subtes lain mengikuti standar yang sama.
- `npm run verify` wajib lolos. Setiap soal PK, PM, PU kuantitatif, dan PU penalaran analitik harus punya
  fungsi cek di `scripts/checks/<subtes>.ts` yang **menghitung ulang** jawaban (bukan menyalin kunci).
  Penalaran analitik dicek dengan brute force semua permutasi dan harus menghasilkan jawaban tunggal.
- `npm run validate` memberi peringatan jika topik yang punya materi/soal kurang dari 10 soal atau sebaran
  kesulitan subtes meleset lebih dari 10 poin dari 30/50/20.
- Soal ditulis langsung sebagai JSON. Setiap mcq/multi wajib punya `whyWrong` untuk semua opsi salah.
- Soal berbasis teks/data bersama memakai stimulus di `content/stimulus/<subtes>-<topik>.json`.
- Soal "menilai simpulan" memakai 4 opsi tetap: Pasti benar, Mungkin benar, Pasti salah, Tidak dapat
  ditentukan karena informasi tidak tersedia (definisi ada di materinya).
- Belum ada grafik SVG; data PU disajikan sebagai tabel Markdown. Komponen grafik SVG bisa ditambah nanti.

## Catatan Fase 3 (LBE)

- 10 teks bacaan orisinal (±170–220 kata, 4 paragraf bernomor "(1)" dst.) di `content/stimulus/lbe-bacaan.json`,
  tema beragam: lingkungan, kesehatan, kota, budaya, belajar, pangan, laut, bahasa, pertanian, media.
- Setiap teks punya satu soal untuk tiap topik bacaan (9 topik), jadi tiap topik bacaan berisi 10 soal dari 10 teks.
- Kunci mcq disebar merata A–E (posisi opsi diacak setelah ditulis). Soal yang merujuk huruf opsi di pembahasan
  harus ikut disesuaikan. PU belum diseimbangkan (kunci masih menumpuk di B/C).

## Catatan Fase 3 (PK)

- 16 topik, 160 soal. Setiap soal PK punya fungsi cek di `scripts/checks/pk.ts`. Helper di sana:
  `pick(id, nilai)` membaca opsi dari file soal dan mencocokkan nilai hasil hitung (lewat `parseOption` di
  `scripts/checks/types.ts`, yang memahami `Rp`, titik ribuan, koma desimal, `\frac`, `\sqrt`, `\pi`);
  `pickText` untuk opsi teks; `compare` untuk soal P vs Q (diuji pada semua kasus); `sufficiency` untuk
  kecukupan data (brute force domain kandidat, menghasilkan huruf A–E).
- Opsi soal P vs Q dan kecukupan data selalu memakai teks baku yang sama (lihat soalnya); urutannya tetap.
- Opsi angka diacak supaya kunci tersebar merata A–E (21/21/21/21/20).
- Soal geometri belum memakai gambar SVG; bangunnya dideskripsikan lengkap dalam teks.
- Di MDX, tulis `\lt` dan `\gt` di dalam rumus, bukan `<` dan `>` (bisa terbaca sebagai JSX).

## Catatan Fase 3 (PM)

- 9 topik, 90 soal. Topik UTBK PM seluruhnya berbasis stimulus: 3 stimulus per topik (4 + 3 + 3 soal),
  campuran mcq, benar-salah, dan isian. Topik fundamental: 1 stimulus (4 soal) + 6 soal mandiri.
  Stimulus di `content/stimulus/pm-<topik>.json`.
- Alat cek bersama ada di `scripts/checks/helpers.ts` (`pickers(subtes)`, `range`, `nCr`, `solve2`, dan lain-lain);
  `pk.ts` dan `pm.ts` memakainya. `nCr`/`nPr` dihitung bertahap supaya tetap bulat untuk n besar.

## Catatan LIP (format 2027, menggantikan LBI)

- Menurut SNPMB, LIP adalah literasi sains dalam arti luas (IPA dan sosial humaniora); skornya dibagi saintek dan soshum.
  Rincian bentuk soal belum diumumkan, jadi soal dimodelkan sebagai teks penyelidikan berdata (percobaan, survei, data
  sosial) dengan pertanyaan cara berpikir ilmiah, bukan hafalan konsep IPA/IPS. Teks berbahasa Indonesia.
- 9 topik, 90 soal: 3 fundamental mandiri (metode ilmiah, membaca data, korelasi dan kausalitas) dan 6 topik UTBK
  (menjelaskan fenomena, merancang penyelidikan, menafsirkan data, simpulan, menilai klaim, menerapkan konteks).
- 10 teks orisinal (5 saintek, 5 soshum, 4 paragraf bernomor, sebagian bertabel) di `content/stimulus/lip-bacaan.json`;
  tiap teks punya satu soal untuk tiap topik UTBK (pola sama dengan LBE). Kunci mcq tersebar rata A–E.
- Tryout paket 1: 30 soal LIP (`paket-01-lip-NNN`, 6 teks `to01-lip-*`). Soal berhitung LIP dicek di
  `scripts/checks/lip.ts` dan `tryout.ts` (tidak wajib, tetapi angka harus konsisten dengan tabel).
- Konten LBI lama (140 soal latihan, 30 soal tryout, bank asli SNBT 2025 LBI 143 soal) dihapus dari repo; ambil dari
  riwayat git kalau perlu. Progres lama yang menyebut LBI diabaikan; `settings.focus` membuang ID subtes yang tidak dikenal,
  dan riwayat tryout lama tetap dinamai lewat `RETIRED_SUBTESTS`/`subtestLabel` di `subtests.ts`.

## Catatan Fase 3 (PBM)

- 11 topik, 110 soal (106 mcq, 2 multi, 2 benar-salah); kunci mcq tersebar rata A–E.
- 5 teks bersoal dengan kalimat bernomor (`content/stimulus/pbm-teks.json`). Setiap teks sengaja memuat satu
  kesalahan untuk tiap topik kata baku, kalimat efektif, diksi/mubazir, kepaduan, dan menyusun kalimat; teks lain
  di dalamnya harus bebas kesalahan agar kunci tunggal. Topik lain berisi soal mandiri.
- Kaidah mengacu pada EYD Edisi V dan KBBI. Hindari soal yang kaidahnya masih diperdebatkan (misalnya status kalimat
  dengan klausa relatif *yang*, atau *bertujuan untuk*).

## Catatan Fase 3 (PPU)

- 10 topik, 110 soal (106 mcq, 3 multi, 1 benar-salah); kunci mcq tersebar rata A–E.
- Bahasa buatan ("bahasa panda") berisi 20 soal. Nomor 011–020 bertema dramok fiktif *Galon Terakhir* (permintaan Fathir,
  2026-12-23): ambil humor absurd dan melodramanya saja, tanpa konten seksual, ejekan orientasi seksual atau ras, dan tokoh
  nyata. Keunikan jawabannya dicek di `scripts/checks/ppu.ts` (semua urutan dan arti kata yang cocok dengan data dicoba).
- 5 teks pendek (koperasi sekolah, pemutihan karang, ronda malam, drone di sawah, bersepeda ke sekolah) (`content/stimulus/ppu-teks.json`); tiap teks punya satu soal untuk
  makna kata, relasi makna, kata hubung, dan frasa. Sisanya soal mandiri, termasuk seluruh soal fundamental,
  analogi kata, dan bahasa buatan.
- Soal bahasa buatan harus terpecahkan tunggal dari data yang diberikan (cek silang semua data).
- Soal kata baku dan imbuhan mengacu pada KBBI dan EYD Edisi V; hindari kata yang punya dua bentuk baku.

## Catatan Fase 4

- Mesin sesi ujian di `src/lib/exam/` (fungsi murni, dites di `tests/exam.test.ts`):
  - `session.ts`: sesi = beberapa bagian berurutan, tiap bagian punya timer sendiri (`durationMs`, `null` = tanpa batas).
    Bagian yang ditutup tidak bisa dibuka lagi; `tick` menutup bagian tepat di batas waktunya; waktu per soal dicatat
    saat pindah soal. Waktu ketika halaman tertutup tidak dihitung sebagai waktu soal, tetapi timer bagian tetap jalan.
  - `compose.ts`: penyusun soal latihan subtes (merata per topik, PU merata per sub-bagian, soal yang belum pernah
    dijawab didahulukan), diagnostik (10 soal, satu per topik, soal sedang didahulukan), rekomendasi diagnostik
    (fundamental dulu), dan bagian tryout (PU dipecah tiga sub-bagian, jadi tryout punya 9 bagian berwaktu).
  - `score.ts`: benar/salah/kosong, persentase, dan skor berbobot kesulitan (1/2/3) berlabel `ESTIMATE_LABEL`.
  - `storage.ts`: sesi berjalan disimpan di localStorage (`belajar-utbk:sesi:<nama>`) supaya bisa dilanjutkan.
- Komponen di `src/components/ujian/`: `ExamRunner` (tampilan CBT: grid nomor, ragu-ragu, konfirmasi lewat `<dialog>`,
  navigasi situs disembunyikan lewat `html[data-exam]`), `ExamResults`, `SubtestPractice`, `Diagnostic`, `Tryout`,
  `QuestionCollection` (bank kesalahan dan bookmark). Komponen induk memproses hasil ketika `finishedAt` terisi.
- Soal dimuat klien dari JSON statis: `/data/soal/<subtes>` dan `/data/tryout/<paket>` (route handler `force-static`).
  Bank kesalahan menentukan sumber dari awalan ID soal (`<subtes>-` atau `<paket>-`).
- Progres: `tryouts` berisi `TryoutResult` (hasil per soal + jawaban, maksimal 20 riwayat), `diagnostics` berisi hasil
  diagnostik terakhir per subtes. Entri rusak dibuang satu per satu saat dibaca, tanpa menghapus progres lain.
- Rencana belajar: `src/lib/plan.ts` (dites di `tests/plan.test.ts`). Minggu terakhir (maks. 2, maks. seperempat
  rencana) untuk pemantapan dan tryout; fundamental sebelum topik UTBK; subtes fokus dua kali lebih sering; topik
  tuntas dilewati; topik lemah = ditandai diagnostik atau akurasi < 60% dari minimal 3 soal.
- Paket tryout `content/tryout/paket-01.json`: 160 soal baru (bukan salinan bank latihan), ID `paket-01-<subtes>-NNN`,
  stimulus di `content/stimulus/tryout-01.json` (ID `to01-...`). Sebaran kesulitan tiap subtes 30/50/20.
  Kunci dihitung ulang di `scripts/checks/tryout.ts`; soal "menilai simpulan", P vs Q, dan kecukupan data memakai
  urutan opsi baku (tidak diacak).

## Catatan Fase 5

- Performa: Markdown + LaTeX di soal, opsi, pernyataan, `whyWrong`, dan stimulus dirender menjadi HTML di server
  (`src/lib/content/render.ts`, unified + rehype-katex). Semua jalur ke klien lewat `clientBundle`/`clientTryout`
  di `load.ts` (halaman topik dan route `/data/...`); komponen klien menampilkannya dengan `<RichText html>`.
  `react-markdown` tidak dipakai lagi; First Load JS halaman soal turun dari ±270 kB ke ±145 kB.
  `getQuestions`/`getTryout` tetap mengembalikan Markdown mentah (dipakai validasi dan skrip).
- Warna: semua lewat variabel CSS di `globals.css`. Teks berwarna aksen pakai `text-accent-ink` (kontras ≥4,5:1);
  `accent` hanya untuk border dan latar.
- Aksesibilitas: audit axe-core pada semua halaman (terang dan gelap, lebar 390 px) tanpa pelanggaran.
  Ada tautan "Lewati ke konten", fokus terlihat, `prefers-reduced-motion` dihormati.
- PWA: `src/app/manifest.ts`, ikon di `public/icons/` dan `src/app/icon.svg`/`favicon.ico`, service worker
  `public/sw.js` (aset statis cache dulu; halaman dan data jaringan dulu, cache saat offline). Didaftarkan oleh
  `ServiceWorker.tsx` hanya di produksi. Naikkan `VERSION` di `sw.js` kalau strategi cache berubah.
- Panduan deploy Vercel dan pemasangan PWA ada di README.

## Soal SNBT asli (bank sumber luar)

- Format `content/asli/<id>.json`: `{ id, subtest, source, title, sets: [{ id, title, questions }] }` (`realBankSchema`).
  ID bank `snbt25-<subtes>`, set `snbt25-<subtes>-d<hari>[s<sesi>]`, soal `<set>-NN` (nomor di sumber).
  Setiap soal wajib `source` sama dengan bank dan `sourceRef` (mis. "PU Day 1 no. 5"); validasi menolak soal bersumber
  luar di luar `content/asli`.
- Soal tetap memakai topik dari `subtests.ts` (untuk hasil per topik), tetapi tidak masuk latihan topik, latihan
  subtes, diagnostik, atau hitungan progres topik. Dikerjakan per set di `/soal-snbt/[set]`
  (`RealSetPractice`, waktu sesuai rasio subtes). Data klien di `/data/asli/<bank>`; bank kesalahan mengenali awalan ID bank.
- Kredit tampil di pembahasan setiap soal (`SourceCredit`), halaman `/soal-snbt`, dan halaman Tentang.
- Teks disalin apa adanya (boleh merapikan ejaan/spasi hasil ekstraksi PDF). Soal yang kuncinya "?", tidak lengkap,
  bergantung gambar yang tidak bisa dibuat ulang sebagai tabel/SVG, atau kuncinya tidak bisa dipastikan tunggal: dibuang.
  Kalau kunci modul berbeda dengan hasil pengecekan, pakai kunci yang terbukti benar dan sebutkan di pembahasan.
- Bank yang ada: PU 141, PK 156, PM 133, LBE 87, PBM 55, PPU 63 soal (bank LBI 143 soal dihapus bersama subtes LBI). Kunci PK/PM dihitung ulang di
  `scripts/checks/asli-pk.ts` dan `asli-pm.ts`. Modul hanya punya kunci PU dan pembahasan PK/PM; kunci LBE, LBI, PBM,
  dan PPU ditentukan sendiri, jadi soal yang jawabannya bisa diperdebatkan (judul, informasi utama, sinonim yang
  bersaing, "kalimat tidak logis", pandangan penulis) sengaja dibuang.
- PBM: kata bercetak tebal ditandai `**…**` di stimulus atau soal; soal "kata bercetak tebal" di Day 8 dibuang karena
  modul tidak mencetak tebal katanya. PBM Day 6 di modul sebenarnya soal PPU (sama dengan PPU Day 6), jadi hanya masuk bank PPU.
- Day 5 di modul banyak mengulang Day 4 (PU, LBE, LBI, PBM); salinan ganda dibuang.

## Autentikasi (proyek 2026-12-11, dikerjakan per fase A–F)

Spesifikasi: pesan Fathir 2026-12-11. Fase: A fondasi → B email+password → C Google → D mode tamu →
E sinkronisasi → F tes dan deploy. Tiap fase: build, lint, tes, validate, commit, ringkasan, lalu berhenti.

- **Library:** Better Auth 1.7 (bukan NextAuth/Auth.js). Jangan menulis sendiri kriptografi, hashing password,
  atau alur OAuth; pakai API Better Auth versi terpasang dan cek dokumentasinya (better-auth.com/docs/*.md).
- **Kode:** semua kode auth di `src/auth/` (`server.ts` konfigurasi `betterAuth`, `client.ts` `createAuthClient`,
  `schemas.ts` Zod input). Route handler `src/app/api/auth/[...all]/route.ts`. Database di `src/db/`
  (`index.ts` Pool `pg` + Drizzle, `schema.ts` tabel progres, `auth-schema.ts` hasil `npm run auth:generate`,
  jangan diubah manual). Migrasi SQL di `drizzle/` (commit), konfigurasi `drizzle.config.ts`.
- **Sesi:** tersimpan di tabel `session` (keluar = sesi dicabut), 30 hari, diperpanjang tiap 1 hari
  (`updateAge`). `cookieCache` strategi `jwt` (HS256, `BETTER_AUTH_SECRET`), 5 menit. Cookie httpOnly,
  SameSite=Lax, Secure di production. Token tidak pernah disimpan di localStorage.
- **Rate limit:** disimpan di database (tabel `rate_limit`, serverless). Masuk 5/menit, daftar 3/menit per IP.
- **Google:** aktif hanya kalau `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` terisi; `prompt: "select_account"`.
  `accountLinking.disableImplicitLinking: true`: Google tidak otomatis menempel ke akun email+password;
  penautan dari halaman Akun setelah masuk dengan password.
- **trustedOrigins:** `PRODUCTION_URL` di `src/config/site.ts` dan `http://localhost:3000`.
- **Rahasia:** hanya di `.env.local` dan Environment Variables Vercel; `.env*` diabaikan git kecuali
  `.env.example` (tanpa nilai). Jangan pernah me-log password, token, atau isi cookie.
- **Middleware:** Next 15.5 memakai `src/middleware.ts` dengan `runtime: "nodejs"` (bukan `proxy.ts` milik Next 16).
  Halaman akun dan API progres tetap memeriksa sesi sendiri; jangan hanya mengandalkan middleware.
- **Service worker:** `/api`, `/akun`, `/masuk`, `/daftar` tidak pernah di-cache.
- **Pengujian lokal:** Postgres lokal (`service postgresql start`, DB `belajar_utbk`), `.env.local` berisi
  `BETTER_AUTH_URL=http://localhost:3000`; jalankan dev di port 3000 (origin lain ditolak `INVALID_ORIGIN`).
- **Fase B (email+password):** validasi Zod di klien (formulir) dan di server (hook `before` di `server.ts`, galat
  `VALIDATION_ERROR` berpesan Indonesia). Kode error Better Auth dipetakan ke pesan Indonesia di `src/auth/errors.ts`
  (email/password salah selalu "Email atau password salah"). `customSession` membuang `token`, `ipAddress`, dan
  `userAgent` dari respons sesi ke klien. `src/auth/redirect.ts` (`safeNext`) hanya menerima path internal dan menolak
  `/masuk`, `/daftar`, `/api`. `session.ts` (server-only): `getSession`, `requireUser(next)`, `getViewer`.
  Komponen di `src/auth/components/` (`SignInForm`, `SignUpForm`, `SignOutButton`, `UserMenu` di header, membaca sesi
  di klien supaya halaman belajar tetap statis). Setelah masuk/daftar/keluar dipakai navigasi penuh
  (`window.location`). Halaman `/masuk`, `/daftar`, `/akun` dinamis, `noindex`, `Cache-Control: no-store`
  (`next.config.ts`).
- **Fase C (Google):** `GoogleButton` (`authClient.signIn.social`, `callbackURL`/`newUserCallbackURL` = `next`,
  `errorCallbackURL` = halaman asal) tampil di `/masuk` dan `/daftar` hanya kalau `googleEnabled`. Galat OAuth datang
  sebagai `?error=<kode>` (mis. `access_denied` saat batal, `account_not_linked` karena `disableImplicitLinking`,
  `email_does_not_match` saat menautkan) dan dipetakan di `src/auth/oauth-errors.ts`; kode tak dikenal → pesan umum.
  `onAPIError.errorURL = "/masuk"` untuk galat tanpa `errorCallbackURL`. Halaman Akun: `LinkGoogleButton`
  (`linkSocial`, email Google harus sama) dan `UnlinkGoogleButton` (hanya kalau masih ada password; butuh sesi segar,
  `SESSION_NOT_FRESH`). Logo Google digambar sebagai SVG inline.
- **Fase D (mode tamu):**
  - Progres format v2 (`PROGRESS_VERSION = 2`): attempt punya `id` (UUID dari `newId()`; data v1 dapat ID stabil
    `legacyAttemptId`), pengaturan punya `updatedAt` (`EPOCH` = belum pernah diubah). `migrateV1` dipakai
    `normalizeStored` dan `importProgress`. `mergeProgress(base, incoming)` menggabung tanpa duplikat (attempt per ID,
    tryout per runId, union bookmark/topik/hari aktif, diagnostik dan pengaturan terbaru menang); idempoten.
  - localStorage per mode (`src/lib/progress/keys.ts`): `belajar-utbk:progress:guest`, `belajar-utbk:progress:user:<id>`,
    mode aktif di `belajar-utbk:scope`; sesi ujian `belajar-utbk:sesi:<scope>:<nama>`. Data lama `belajar-utbk:v1`
    disalin ke kunci tamu lalu dihapus (hanya setelah salinan tersimpan). `store.ts`: `getScope/setScope/useScope`,
    `readProgressOf/writeProgressOf`, `clearScopeData`. `themeInitScript` membaca progres mode aktif.
  - Cookie `belajar_mode=guest` (1 tahun, tidak httpOnly supaya banner bisa membacanya; bukan pengaman) dipasang/dihapus
    lewat server action `src/auth/guest-actions.ts`. `useViewer()` (klien) = user/guest/none/loading.
  - Komponen: `GuestButton` (di /masuk dan /daftar), `GuestBanner` (di layout), `LeaveGuestButton` (dialog simpan/hapus
    data, lalu ke /masuk), `AccountPrompt`/`AccountCard` (fitur khusus akun; dipakai di Pengaturan), `AuthSync`
    (di layout: ganti mode saat masuk/keluar, hapus cookie tamu setelah masuk, munculkan `MergeProgressDialog`),
    `MergeProgressDialog` (Gabungkan → gabung lokal ke kunci akun lalu hapus data tamu; Jangan → tidak ditanya lagi
    selama isi data tamu sama). Keluar akun menghapus data mode akun dari perangkat.
  - Middleware melindungi semua halaman kecuali /masuk, /daftar, /tentang, /privasi, /ketentuan, /informasi, `/api`, `/data`, dan aset. Halaman belajar:
    sesi atau cookie tamu; /akun: hanya sesi. Tanpa cookie sesi, middleware tidak memanggil server auth.
- **Fase E (sinkronisasi):**
  - Fungsi murni di `src/lib/progress/sync-model.ts` (dites di `tests/sync.test.ts` dengan server tiruan dua perangkat):
    `SyncState` = yang diketahui klien sudah ada di server (ID attempt/tryout, bookmark, `settingsUpdatedAt`, topik
    dibaca, hari aktif, waktu diagnostik). `computePush` = selisih lokal terhadap state, dipotong `SYNC_LIMITS`
    (500 attempt, 5 tryout per kiriman); `afterPush` memperbarui state; `applyServer` menggabung snapshot server tanpa
    menimpa perubahan lokal yang belum terkirim (bookmark/topik yang ditambah atau dilepas). Skema Zod kiriman
    `pushPayloadSchema` (strict, ID soal `^[a-z0-9-]+$`) dipakai klien dan server.
  - API `src/app/api/progres/route.ts`: GET snapshot, POST kiriman. Selalu `auth.api.getSession` (cookie tamu tidak
    berlaku), cek Origin untuk POST, batas body 1 MB (413), validasi Zod (400), `Cache-Control: private, no-store`.
    Penyimpanan di `src/db/progress.ts`: attempt dan tryout `onConflictDoNothing` (tidak berubah), bookmark dan
    pengaturan upsert dengan `setWhere updatedAt` lebih baru, misc (topik dibaca, hari aktif, diagnostik) dibaca
    `FOR UPDATE` lalu digabung `mergeMisc`. Riwayat tryout di GET maksimal `MAX_TRYOUT_HISTORY` terbaru.
  - Mesin klien `src/lib/progress/sync.ts`: `startSync(uid)` (dipanggil `AuthSync`) menarik server sekali per tab
    (dan lagi kalau tab aktif kembali setelah >5 menit), lalu mengirim perubahan dengan debounce 3 detik; kirim segera
    saat tab disembunyikan (`keepalive`) dan saat kembali online. Satu proses sinkronisasi pada satu waktu.
    State disimpan di `belajar-utbk:sinkron:<uid>`. `flushSync()` dipanggil `SignOutButton` sebelum keluar; kalau gagal
    (offline), dialog memperingatkan bahwa progres yang belum terkirim akan hilang. `useSyncStatus` +
    `SyncStatusText` menampilkan status di Pengaturan dan Akun.

- **Fase F (uji dan deploy):**
  - Aturan akses halaman dipisah ke `src/auth/access.ts` (`accessLevel`, `canAccess`, fungsi murni) dan dipakai
    middleware. Tes: `tests/auth-access.test.ts` (aturan + pola matcher dibaca dari `src/middleware.ts`),
    `tests/auth-guest.test.ts` (cookie tamu, pemindahan data v1 dengan localStorage tiruan, pemisahan per mode),
    `tests/auth-redirect.test.ts`, `tests/progress-v2.test.ts` (penggabungan), `tests/sync.test.ts`.
  - `server.ts` memasang penangan pada `auth.$context`: tanpa itu, konfigurasi yang belum lengkap di production
    (mis. `BETTER_AUTH_SECRET` kosong) menjadi unhandledRejection yang menjatuhkan middleware di Vercel
    (`MIDDLEWARE_INVOCATION_FAILED`, semua halaman 500). Sekarang halaman publik dan mode tamu tetap jalan, endpoint
    auth gagal dengan log `[auth] …`.
  - Deploy preview tidak memakai auth (origin preview tidak di `trustedOrigins`); variabel auth hanya untuk Production.
  - Checklist uji manual di `docs/uji-manual.md`; panduan deploy dan tabel masalah umum di `docs/setup-auth.md` langkah 5.

## Legal dan privasi (2026-12-21)

- `/privasi` (Kebijakan Privasi + daftar cookie) dan `/ketentuan` (Ketentuan Layanan), publik, ditautkan di footer.
  Kontak pengelola dari `CONTACT_EMAIL` dan tanggal versi dari `LEGAL_UPDATED` di `src/config/site.ts`
  (`CONTACT_EMAIL` kosong = kalimat kontak tidak tampil). Perbarui kedua halaman dan `LEGAL_UPDATED` setiap kali
  data yang disimpan, cookie, atau layanan pihak ketiga berubah.
- Tidak ada banner cookie karena hanya ada cookie yang diperlukan (sesi Better Auth, `belajar_mode`), tanpa analitik
  atau iklan. Kalau nanti menambah analitik/iklan/pelacak pihak ketiga, banner persetujuan wajib dibuat dulu.
- Daftar: `SignUpChoices` berisi satu kotak persetujuan (Ketentuan, Privasi, usia 18+ atau izin orang tua/wali), tidak
  dicentang otomatis, menahan tombol Google dan formulir email. /masuk menampilkan pemberitahuan yang sama.
- Data minimal di `server.ts`: sesi disimpan tanpa IP dan user agent (`databaseHooks.session`), token OAuth Google
  tidak disimpan (`databaseHooks.account`), foto profil Google tidak disimpan (`mapProfileToUser`).
- Hapus akun: `user.deleteUser.enabled`; `DeleteAccountButton` di /akun (password untuk akun berpassword, sesi segar
  untuk akun Google saja); tabel progres ikut terhapus lewat cascade; data akun di perangkat dihapus lalu ke
  `/masuk?akun=dihapus`.

## Informasi SNPMB 2027 (2026-12-21)

- Halaman publik `/informasi` (tab "Informasi" di menu utama) merangkum paparan resmi "Informasi Seleksi Masuk PTN
  Tahun 2027": jalur dan kuota, registrasi akun, SNBP, SNBT, komponen UTBK 2027, tanggal penting, kontak SNPMB.
- Isinya ada di `src/config/snpmb-2027.ts` (kutipan informasi resmi, bukan konfigurasi latihan). Halaman membandingkan
  komposisi resmi dengan `subtests.ts`: kalau sama, catatannya menyebut latihan sudah format 2027; kalau berbeda, selisihnya
  ditampilkan.
- Hitung mundur Beranda dan rencana belajar memakai `UTBK_START_DATE` (20 April 2027, hari pertama UTBK resmi) dari
  file itu. Isian tanggal UTBK di Pengaturan dihapus (permintaan Fathir); field `settings.utbkDate` tetap ada di skema
  progres dan sinkronisasi hanya supaya data lama tetap valid, dan tidak dibaca lagi.

## Data PTN dan target (2026-12-21)

- Pilihan PTN dan prodi di Pengaturan > Target memakai `src/data/ptn-snpmb.json` (146 PTN; SNBT dan SNBP 2026), dibuat dari
  Excel Fathir dengan `python3 scripts/import-ptn.py <file.xlsx> src/data/ptn-snpmb.json`. Jangan diubah manual. Tahun, sumber
  (SNPMB, diolah analitica.id), dan singkatan PTN untuk pencarian ada di `src/config/ptn.ts`.
- Fungsi murni di `src/lib/ptn/model.ts` (dites di `tests/ptn.test.ts`), klien memuat `/data/ptn` dan `/data/ptn/<kode>` (statis)
  lewat `useTarget`. Komponen di `src/components/ptn/`.
- Target tersimpan sebagai teks di `settings.targetPtn` (nama) dan `targetProdi` ("Nama (Jenjang)"), jadi skema progres dan
  sinkronisasi tidak berubah dan isian bebas yang lama tetap tampil.
- **Target skor selalu isian pengguna** (keputusan Fathir): jangan diisi atau disarankan dari data prodi.

## Halaman (target)

`/`, `/subtes/[id]`, `/subtes/[id]/[topik]`, `/subtes/[id]/diagnostik`, `/latihan/[id]`,
`/tryout`, `/tryout/[paket]`, `/tryout/[paket]/hasil`, `/rencana`, `/bank-kesalahan`,
`/bookmark`, `/pengaturan`, `/tentang`, `/privasi`, `/ketentuan`, `/informasi`, `/soal-snbt`, `/soal-snbt/[set]`, `/masuk`, `/daftar`, `/akun`.

## Desain

Bersih dan tenang, nyaman untuk belajar lama; teks bacaan besar dengan lebar baris nyaman.
Identitas visual sendiri, bukan template generik. Mode ujian menyembunyikan navigasi.
Mobile-first, dark mode, bisa dipakai dengan keyboard. Rencana belajar, ringkasan materi,
dan kartu rumus rapi saat dicetak (print stylesheet).

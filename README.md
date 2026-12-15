# Belajar UTBK

Web belajar UTBK-SNBT berbahasa Indonesia: materi fundamental, pembahasan per topik, latihan soal,
latihan subtes berwaktu, tes diagnostik, tryout lengkap, bank kesalahan, dan rencana belajar.
Dibuat dengan Next.js 15, TypeScript, dan Tailwind CSS 4. Bisa dipakai sebagai tamu
(progres di browser, bisa diekspor/impor JSON dari halaman Pengaturan) atau dengan akun (Better Auth +
Postgres Neon), yang menyinkronkan progres. Penyiapan database, rahasia, dan login Google:
[docs/setup-auth.md](docs/setup-auth.md).

Spesifikasi lengkap, aturan konten, dan skema data ada di `CLAUDE.md`.

Web ini bukan situs resmi SNPMB.

## Menjalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan |
| `npm run build` lalu `npm start` | build produksi dan menjalankannya |
| `npm run validate` | cek semua konten (skema, ID, topik, stimulus, komposisi tryout) lalu hitung ulang kunci |
| `npm run verify` | hanya hitung ulang kunci soal hitungan dan penalaran analitik |
| `npm test` | tes Vitest |
| `npm run typecheck` / `npm run lint` | cek tipe / ESLint |

Service worker (mode offline) hanya aktif di build produksi, jadi cobalah lewat `npm run build && npm start`.

## Deploy ke Vercel

Halaman belajar dirender statis saat build. Fitur akun butuh database Neon dan lima variabel lingkungan;
ikuti [docs/setup-auth.md](docs/setup-auth.md) (langkah 1–5). Tanpa variabel itu build tetap berhasil dan
halaman belajar tetap bisa dipakai lewat mode tamu, tetapi daftar/masuk tidak berfungsi. Setelah deploy, jalankan
checklist [docs/uji-manual.md](docs/uji-manual.md).

1. Push repo ini ke GitHub (repo privat juga bisa).
2. Masuk ke [vercel.com](https://vercel.com) dengan akun GitHub, lalu pilih **Add New… → Project**.
3. Pilih repo `belajar-utbk` lalu **Import**. Vercel mengenali Next.js otomatis; biarkan pengaturan bawaan:
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: bawaan (`.next`)
   - Install Command: `npm install`
   - Environment Variables: lima variabel dari `.env.example` (lihat docs/setup-auth.md)
4. Klik **Deploy**. Setelah selesai (sekitar 1–2 menit) web bisa dibuka di alamat `https://<nama-proyek>.vercel.app`.
5. Setiap push ke `main` akan dideploy ulang otomatis. Setiap pull request mendapat alamat *preview* sendiri
   untuk dicek sebelum di-merge.

Disarankan menjalankan `npm run validate` dan `npm test` sebelum push, karena Vercel hanya menjalankan build.
Kalau ingin Vercel ikut menolak konten yang tidak valid, ubah Build Command menjadi
`npm run validate && npm run build`.

**Domain sendiri (opsional):** di proyek Vercel buka **Settings → Domains**, tambahkan domain, lalu ikuti
petunjuk DNS yang ditampilkan.

**Catatan progres pengguna:** progres tamu disimpan per browser dan per domain. Kalau alamat web berubah
(misalnya pindah ke domain sendiri), tamu perlu ekspor progres dari alamat lama lalu impor di alamat baru.
Pengguna yang masuk cukup masuk lagi di alamat baru; progresnya ditarik dari server.

## Memasang sebagai aplikasi (PWA)

Setelah dideploy, web bisa dipasang ke layar utama:

- **Android (Chrome):** menu ⋮ → *Tambahkan ke layar utama* / *Instal aplikasi*.
- **iPhone (Safari):** tombol Bagikan → *Tambah ke Layar Utama*.
- **Laptop (Chrome/Edge):** ikon instal di bilah alamat.

Halaman dan soal yang pernah dibuka tetap bisa dipakai saat offline. Konten baru dimuat setiap kali online.

## Mengubah konten

- Data subtes (jumlah soal, waktu, daftar topik) hanya ada di `src/config/subtests.ts`.
- Materi: `content/<subtes>/fundamental/*.mdx` dan `content/<subtes>/materi/*.mdx`.
- Soal: `content/<subtes>/soal/*.json`, stimulus bersama di `content/stimulus/`, tryout di `content/tryout/`.
- Nama web: `src/config/site.ts`.

Setelah mengubah konten, jalankan `npm run validate` dan `npm test`.

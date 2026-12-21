# Menyiapkan autentikasi

Panduan ini menyiapkan database, rahasia, login Google, dan deploy untuk fitur akun.
Autentikasi memakai [Better Auth](https://www.better-auth.com) dengan Postgres (Neon) dan Drizzle ORM.

Semua rahasia hanya disimpan di `.env.local` (komputer sendiri) dan di Environment Variables Vercel.
`.env.local` sudah diabaikan git; jangan pernah commit, kirim lewat chat, atau tempel di issue.

Variabel yang dibutuhkan (lihat `.env.example`):

| Variabel | Isi |
|---|---|
| `BETTER_AUTH_SECRET` | string acak ≥32 karakter untuk menandatangani cookie dan token |
| `BETTER_AUTH_URL` | alamat web: `http://localhost:3000` atau domain production |
| `DATABASE_URL` | connection string Postgres dari Neon |
| `GOOGLE_CLIENT_ID` | Client ID OAuth Google |
| `GOOGLE_CLIENT_SECRET` | Client Secret OAuth Google |

Mulai dengan menyalin contoh: `cp .env.example .env.local`.

## 1. Database Neon dan `DATABASE_URL`

1. Buka [console.neon.tech](https://console.neon.tech) dan masuk (bisa dengan akun GitHub atau Google).
2. Klik **New Project**. Beri nama `belajar-utbk`, pilih versi Postgres terbaru dan region terdekat
   (mis. **AWS Asia Pacific (Singapore)**), lalu **Create project**.
3. Di dashboard proyek, klik **Connect**. Pilih branch `production`, database `neondb`, dan aktifkan
   **Connection pooling** (alamat host berisi `-pooler`; cocok untuk serverless Vercel).
4. Salin connection string-nya, bentuknya kira-kira
   `postgresql://neondb_owner:xxxx@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`.
5. Isi `DATABASE_URL=` di `.env.local` dengan string itu.

Tips: Neon bisa membuat branch database. Kalau ingin database terpisah untuk pengembangan, buat branch
`dev` dan pakai connection string branch itu di `.env.local`, sedangkan Vercel memakai branch `production`.

## 2. Membuat `BETTER_AUTH_SECRET`

Rahasia harus acak dan minimal 32 karakter. Jalankan salah satu perintah ini di terminal:

```bash
openssl rand -base64 32
# atau, tanpa openssl:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Salin hasilnya ke `BETTER_AUTH_SECRET=` di `.env.local`. Buat rahasia **berbeda** untuk production
(Vercel). Mengganti rahasia akan mengeluarkan semua pengguna dari sesinya.

Isi juga `BETTER_AUTH_URL=http://localhost:3000` di `.env.local`.

## 3. Google Cloud Console (login dengan Google)

Langkah ini bisa ditunda; tanpa `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, login Google tidak aktif
dan login email + password tetap jalan.

1. Buka [console.cloud.google.com](https://console.cloud.google.com). Di pemilih proyek (kiri atas) klik
   **New Project**, beri nama `Belajar UTBK`, lalu **Create**. Pastikan proyek itu yang terpilih.
2. Buka menu **APIs & Services → OAuth consent screen** (sekarang bernama **Google Auth Platform**).
   Klik **Get started**:
   - **App information:** nama aplikasi (mis. `Belajar UTBK`) dan email dukungan.
   - **Audience:** pilih **External**.
   - **Contact information:** email kamu. Setujui kebijakan, lalu **Create**.
3. Di **Google Auth Platform → Data Access**, scope bawaan `openid`, `email`, dan `profile` sudah cukup;
   tidak perlu menambah scope lain.
4. **Status publikasi.** Aplikasi baru berstatus **Testing**: hanya akun yang terdaftar di
   **Audience → Test users** yang bisa login (maksimal 100). Selama mencoba, tambahkan email kamu di sana.
   Supaya semua orang bisa login, buka **Audience** lalu klik **Publish app** → **Confirm**
   (status menjadi **In production**). Karena hanya memakai scope dasar, aplikasi biasanya tidak perlu
   verifikasi Google, tetapi Google bisa meminta logo/domain diverifikasi kalau kamu menambahkannya di Branding.
5. Buka **Google Auth Platform → Clients → Create client**:
   - **Application type:** Web application. **Name:** `Belajar UTBK Web`.
   - **Authorized JavaScript origins:**
     - `http://localhost:3000`
     - `https://belajar-utbk-vtrn28.vercel.app` (domain production; tambahkan domain sendiri kalau ada)
   - **Authorized redirect URIs:**
     - `http://localhost:3000/api/auth/callback/google`
     - `https://belajar-utbk-vtrn28.vercel.app/api/auth/callback/google`
   - Klik **Create**.
6. Salin **Client ID** dan **Client secret** ke `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di
   `.env.local`. Client secret hanya ditampilkan penuh saat dibuat; kalau hilang, buat secret baru di
   halaman client tersebut.

Setelah `.env.local` diisi, jalankan ulang `npm run dev`; tombol **Masuk dengan Google** muncul di `/masuk` dan
`/daftar`, dan bagian **Google** muncul di halaman Akun.

Cara kerja penautan:
- Email yang belum pernah terdaftar: masuk dengan Google langsung membuat akun baru.
- Email yang sudah terdaftar dengan password: Google **tidak** otomatis ditautkan (demi keamanan, karena email
  akun password belum diverifikasi). Masuk dengan password dulu, lalu buka **Akun → Tautkan Google** dan pilih
  akun Google dengan email yang sama.

Alamat redirect harus sama persis (http/https, tanpa garis miring di akhir). Kesalahan
`redirect_uri_mismatch` hampir selalu berarti alamat di Google berbeda dengan `BETTER_AUTH_URL`.

## 4. Menjalankan migrasi

Skema ada di `src/db/schema.ts` (tabel Better Auth di `src/db/auth-schema.ts`) dan file SQL migrasi di
`drizzle/`. Setelah `.env.local` terisi:

```bash
npm install
npm run db:migrate   # membuat/memperbarui tabel di database DATABASE_URL
npm run dev          # buka http://localhost:3000
```

Perintah lain:

| Perintah | Fungsi |
|---|---|
| `npm run db:generate` | membuat file migrasi baru setelah `src/db/schema.ts` diubah |
| `npm run db:migrate` | menerapkan migrasi yang belum dijalankan |
| `npm run db:studio` | melihat isi database di browser (Drizzle Studio) |
| `npm run auth:generate` | membuat ulang `src/db/auth-schema.ts` setelah konfigurasi/plugin Better Auth berubah |

Migrasi untuk production dijalankan dari komputer sendiri dengan `DATABASE_URL` mengarah ke database
production, mis. `DATABASE_URL="postgresql://…" npm run db:migrate`. Jalankan **sebelum** deploy yang
membutuhkan tabel baru.

## 5. Environment Variables Vercel dan deploy

1. Buka [vercel.com](https://vercel.com) → proyek `belajar-utbk-vtrn28` → **Settings → Environment Variables**.
2. Tambahkan kelima variabel untuk environment **Production**:
   - `BETTER_AUTH_SECRET`: rahasia baru khusus production (langkah 2). Centang **Sensitive**.
   - `BETTER_AUTH_URL`: `https://belajar-utbk-vtrn28.vercel.app` (tanpa garis miring di akhir).
   - `DATABASE_URL`: connection string Neon branch production (pooled, ada `-pooler` di host).
   - `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` (centang **Sensitive** untuk secret). Boleh menyusul;
     tanpa keduanya tombol Google tidak tampil.
3. Jalankan migrasi ke database production dari komputer sendiri (langkah 4):
   `DATABASE_URL="postgresql://…pooler…/neondb?sslmode=require" npm run db:migrate`.
4. Buka tab **Deployments**, pilih deploy production teratas, klik **⋯ → Redeploy**. Variabel baru hanya
   terbaca oleh deploy yang dibuat setelah variabel disimpan. Push berikutnya ke `main` juga otomatis memakainya.
5. Cek cepat setelah deploy selesai:
   - `https://belajar-utbk-vtrn28.vercel.app/api/auth/ok` menjawab `{"ok":true}`.
   - Membuka `/` tanpa masuk mengalihkan ke `/masuk?next=…`; `/tentang` terbuka tanpa masuk.
   - Daftar akun baru di `/daftar`, lalu jalankan checklist lengkap di [uji-manual.md](uji-manual.md).

### Deploy preview (pull request)

Setiap pull request mendapat alamat preview `belajar-utbk-vtrn28-git-<branch>-aralep.vercel.app`. Alamat itu
tidak ada di `trustedOrigins` dan di redirect URI Google, jadi **daftar/masuk sengaja tidak dipakai di preview**.
Jangan isi variabel auth untuk environment **Preview** (terutama jangan pakai database production di sana).
Preview tetap bisa dicek lewat mode tamu. Fitur akun dicoba di komputer sendiri (`npm run dev`) dan di production.

### Kalau ada masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `/api/auth/ok` error 500, log Vercel: "You are using the default secret" | `BETTER_AUTH_SECRET` belum diisi untuk Production, atau belum redeploy setelah diisi. |
| Halaman belajar tetap jalan (mode tamu) tapi daftar/masuk gagal "Terjadi kesalahan. Coba lagi sebentar lagi." | Variabel auth atau database belum lengkap. Cek **Logs** di Vercel untuk baris `[auth]`. |
| Daftar gagal, log: `relation "user" does not exist` | Migrasi belum dijalankan ke database production (langkah 3). |
| Masuk ditolak `INVALID_ORIGIN` / 403 | Alamat yang dibuka tidak sama dengan `PRODUCTION_URL` (`src/config/site.ts`) atau `BETTER_AUTH_URL`. |
| Google: `redirect_uri_mismatch` | Redirect URI di Google Console tidak sama persis dengan `BETTER_AUTH_URL` + `/api/auth/callback/google`. |
| Google: "akses diblokir"/hanya kamu yang bisa masuk | Aplikasi OAuth masih berstatus Testing; tambahkan test user atau **Publish app** (langkah 3.4). |
| Terlalu banyak percobaan (429) | Rate limit: 5 kali masuk / 3 kali daftar per menit per IP. Tunggu satu menit. |

Kalau memakai domain sendiri, ganti `BETTER_AUTH_URL`, tambahkan domain itu di `PRODUCTION_URL`
(`src/config/site.ts`, dipakai sebagai trustedOrigins), dan tambahkan origin + redirect URI-nya di Google.

## Catatan keamanan

- Sesi disimpan di tabel `session`; keluar menghapus barisnya, jadi sesi benar-benar dicabut.
- Cookie sesi bersifat `HttpOnly`, `SameSite=Lax`, dan `Secure` di production. Token tidak pernah
  disimpan di localStorage.
- Percobaan masuk dan daftar dibatasi (rate limit) dan hitungannya disimpan di database, karena fungsi
  serverless tidak berbagi memori.
- Jangan me-log password, token, atau isi cookie.

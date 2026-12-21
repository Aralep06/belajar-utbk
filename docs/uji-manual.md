# Checklist uji manual autentikasi

Jalankan di production setelah variabel Vercel diisi dan migrasi dijalankan (lihat [setup-auth.md](setup-auth.md)),
atau di komputer sendiri dengan `npm run dev` (port 3000). Pakai jendela biasa dan jendela penyamaran (incognito)
supaya bisa mencoba dua "perangkat". Centang tiap baris yang hasilnya sesuai.

Siapkan: satu email yang belum pernah didaftarkan (akun A), dan satu akun Google (kalau Google sudah diaktifkan).

## 1. Halaman publik dan proteksi

- [ ] Di jendela incognito baru, buka `/`. Diarahkan ke `/masuk?next=%2F`.
- [ ] Buka `/subtes/pu`. Diarahkan ke `/masuk?next=%2Fsubtes%2Fpu`.
- [ ] Buka `/tentang`. Terbuka tanpa diarahkan.
- [ ] Buka `/akun`. Diarahkan ke `/masuk?next=%2Fakun`.
- [ ] Buka `/masuk?next=https://google.com`, lalu masuk. Setelah masuk dibawa ke dashboard (`/`), bukan ke situs lain.

## 2. Daftar

- [ ] Di `/daftar`, isi password 7 karakter. Muncul pesan minimal 8 karakter, formulir tidak terkirim.
- [ ] Isi konfirmasi password yang berbeda. Muncul pesan bahwa konfirmasi tidak sama.
- [ ] Isi data akun A yang benar lalu **Daftar**. Langsung masuk dan sampai di dashboard; nama tampil di menu pengguna.
- [ ] Keluar, lalu coba daftar lagi dengan email akun A. Muncul pesan bahwa email sudah terdaftar.

## 3. Masuk dan salah password

- [ ] Di `/masuk`, isi email akun A dengan password salah. Muncul "Email atau password salah".
- [ ] Isi email yang tidak terdaftar. Pesannya sama persis: "Email atau password salah".
- [ ] Coba password salah 6 kali dalam satu menit. Percobaan ke-6 ditolak dengan pesan terlalu banyak percobaan.
- [ ] Tunggu satu menit, masuk dengan password benar. Berhasil.

## 4. Refresh setelah masuk

- [ ] Setelah masuk, tekan refresh (F5) di beberapa halaman (`/`, `/subtes/pu`, `/akun`). Tetap masuk, tidak diarahkan ke `/masuk`.
- [ ] Tutup tab, buka lagi alamat web. Masih masuk.
- [ ] (DevTools → Application → Cookies) cookie sesi bertanda **HttpOnly**, **Secure** (production), **SameSite Lax**.
      Di **Local Storage** tidak ada token sesi.

## 5. Google (kalau sudah diaktifkan)

- [ ] Di `/masuk`, klik **Masuk dengan Google**. Google meminta memilih akun (layar "Pilih akun").
- [ ] Klik **Batal**/tutup di layar Google. Kembali ke `/masuk` dengan pesan ramah, bukan halaman error.
- [ ] Masuk dengan akun Google yang emailnya belum terdaftar. Akun baru dibuat dan langsung masuk.
- [ ] Masuk dengan Google memakai email yang sudah terdaftar dengan password (akun A). Ditolak dengan pesan untuk
      masuk dengan password dulu lalu menautkan Google dari halaman Akun.
- [ ] Masuk dengan password akun A → `/akun` → **Tautkan Google** dengan email yang sama. Setelah itu masuk dengan
      Google berhasil ke akun A.
- [ ] Coba tautkan akun Google dengan email lain. Ditolak dengan pesan bahwa email harus sama.

## 6. Keluar

- [ ] Kerjakan beberapa soal, lalu menu pengguna → **Keluar**. Diarahkan ke `/masuk`.
- [ ] (DevTools → Local Storage) tidak ada lagi kunci `belajar-utbk:progress:user:…`.
- [ ] Masuk lagi. Soal yang dikerjakan tadi tetap tercatat (ditarik dari server).

## 7. Mode tamu

- [ ] Di jendela incognito, `/masuk` → **Lanjut sebagai tamu**. Dashboard terbuka dengan banner
      "Kamu sedang dalam mode tamu. Progres hanya tersimpan di perangkat ini." dan tombol **Buat akun**.
- [ ] Kerjakan beberapa soal dan tandai satu bookmark. Refresh: progres tetap ada.
- [ ] Buka `/akun` sebagai tamu. Diarahkan ke `/masuk` (cookie tamu tidak cukup).
- [ ] Di Pengaturan, bagian akun menampilkan ajakan masuk/buat akun.
- [ ] Keluar dari mode tamu → pilih **Simpan data**. Kembali ke `/masuk`; masuk lagi sebagai tamu, progres masih ada.
- [ ] Keluar dari mode tamu → pilih **Hapus data**. Masuk lagi sebagai tamu, progres kosong.

## 8. Tamu ke akun

- [ ] Sebagai tamu, kerjakan beberapa soal dan satu bookmark. Klik **Buat akun** di banner, daftar akun baru (akun B).
      Muncul dialog "Gabungkan progres dari perangkat ini ke akunmu?".
- [ ] Pilih **Gabungkan**. Soal dan bookmark tamu muncul di akun B; banner tamu hilang.
- [ ] Keluar lalu masuk lagi ke akun B. Jumlah soal yang dikerjakan sama (tidak dobel).
- [ ] Ulangi sebagai tamu baru dengan progres lain, masuk ke akun B, pilih **Jangan**. Progres akun B tidak berubah,
      dan dialog tidak muncul lagi saat masuk berikutnya (selama data tamu tidak berubah).

## 9. Sinkronisasi antarperangkat

- [ ] Masuk ke akun A di jendela biasa dan di browser lain/HP. Kerjakan satu soal dan bookmark di perangkat pertama.
- [ ] Tunggu beberapa detik (status di Pengaturan/Akun menjadi "Progres tersimpan di akun"), lalu refresh perangkat kedua.
      Soal dan bookmark muncul.
- [ ] Lepas bookmark di perangkat kedua, keluar, lalu refresh perangkat pertama. Bookmark ikut hilang.
- [ ] Matikan internet (DevTools → Network → Offline), kerjakan soal, lalu klik **Keluar**. Muncul peringatan bahwa
      progres belum tersimpan di akun, dengan pilihan tetap masuk atau tetap keluar.

## 10. Keamanan singkat

- [ ] Buka `/api/progres` di jendela incognito. Jawaban 401, bukan data.
- [ ] Buka `/akun` setelah keluar, lalu lihat **Network → Headers**: `Cache-Control` berisi `no-store`.
- [ ] Repo tidak berisi `.env.local` (`git status` bersih, `.env.example` tanpa nilai).

## 11. Privasi dan hapus akun

- [ ] Footer setiap halaman menautkan Tentang, Kebijakan Privasi, dan Ketentuan Layanan; ketiganya bisa dibuka tanpa
      masuk (jendela incognito).
- [ ] Di `/daftar`, klik **Daftar** atau **Daftar dengan Google** tanpa mencentang persetujuan. Muncul pesan dan fokus
      pindah ke kotak centang; tidak ada akun yang dibuat.
- [ ] Akun email: `/akun` → **Hapus akun** → password salah memberi "Password salah."; password benar mengarah ke
      `/masuk` dengan pesan akun sudah dihapus. Masuk lagi dengan email itu gagal.
- [ ] Akun Google saja: masuk dengan Google lalu langsung **Hapus akun**. Akun terhapus tanpa diminta password.
- [ ] Di Neon (SQL Editor): `select ip_address, user_agent from session` berisi kosong untuk sesi baru, dan
      `select access_token, refresh_token, id_token from account where provider_id = 'google'` kosong.

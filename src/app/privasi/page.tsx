import type { Metadata } from "next";
import Link from "next/link";
import { LegalContact, LegalUpdated } from "@/components/legal/LegalMeta";
import { SITE_NAME } from "@/config/site";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

const COOKIES = [
  {
    name: "better-auth.session_token",
    purpose: "menandai bahwa kamu sudah masuk; tidak bisa dibaca skrip (httpOnly).",
    lifetime: "30 hari, diperpanjang saat dipakai, dihapus saat keluar",
  },
  {
    name: "better-auth.session_data",
    purpose: "salinan singkat data sesi supaya halaman tidak perlu selalu bertanya ke database.",
    lifetime: "5 menit",
  },
  {
    name: "better-auth.state",
    purpose: "cookie ini dan beberapa cookie sejenis menjadi pengaman sementara selama proses masuk dengan Google.",
    lifetime: "beberapa menit",
  },
  {
    name: "belajar_mode",
    purpose: "mengingat bahwa kamu memilih belajar sebagai tamu.",
    lifetime: "1 tahun, dihapus saat masuk ke akun",
  },
];

export default function Page() {
  return (
    <div className="prose-baca space-y-4">
      <h1 className="font-sans text-3xl font-bold">Kebijakan Privasi</h1>
      <LegalUpdated />
      <p>
        Halaman ini menjelaskan data apa yang dipakai {SITE_NAME}, untuk apa, di mana disimpan, dan cara menghapusnya.
        Prinsipnya: kami hanya menyimpan data yang dibutuhkan supaya kamu bisa belajar dan melanjutkan progres. Tidak ada
        iklan, tidak ada pelacak analitik, dan data tidak dijual atau dibagikan untuk pemasaran.
      </p>

      <h2 id="data">Data yang disimpan</h2>
      <h3>Sebagai tamu</h3>
      <p>
        Mode tamu tidak mengirim progres ke server. Jawaban soal, hasil tryout, bookmark, dan pengaturan hanya tersimpan di
        penyimpanan lokal (localStorage) browser yang kamu pakai.
      </p>
      <h3>Dengan akun</h3>
      <ul>
        <li>
          <strong>Nama dan email.</strong> Dipakai untuk masuk dan menampilkan akunmu.
        </li>
        <li>
          <strong>Password</strong>, hanya dalam bentuk hash. Password aslinya tidak pernah disimpan dan tidak bisa kami
          lihat.
        </li>
        <li>
          <strong>Akun Google</strong>, kalau kamu masuk dengan Google: nama, email, dan ID akun Google. Kami tidak
          menyimpan foto profil, token akses, atau isi akun Googlemu yang lain.
        </li>
        <li>
          <strong>Progres belajar:</strong> jawaban soal (benar atau salah, waktu pengerjaan), hasil tryout, bookmark,
          topik yang sudah dibaca, hari aktif, hasil diagnostik, dan pengaturan. Disimpan supaya progres bisa dibuka di
          perangkat lain.
        </li>
        <li>
          <strong>Sesi masuk:</strong> token sesi dan waktu kedaluwarsanya. Alamat IP dan jenis browser tidak disimpan
          bersama sesi.
        </li>
      </ul>
      <h3>Untuk keamanan</h3>
      <p>
        Untuk membatasi percobaan masuk dan daftar yang berlebihan, server mencatat sementara alamat IP beserta jumlah
        percobaannya dalam rentang satu menit. Penyedia hosting juga mencatat log permintaan standar (misalnya alamat IP
        dan halaman yang diminta) untuk menjaga layanan tetap berjalan.
      </p>
      <p>
        Kami tidak meminta tanggal lahir, nomor telepon, sekolah, alamat, atau data lain yang tidak dibutuhkan untuk
        belajar.
      </p>

      <h2 id="cookie">Cookie dan penyimpanan lokal</h2>
      <p>
        {SITE_NAME} hanya memakai cookie yang diperlukan agar web berfungsi. Tidak ada cookie iklan, analitik, atau
        pelacak pihak ketiga, jadi tidak ada pilihan cookie yang perlu kamu atur.
      </p>
      <ul>
        {COOKIES.map((c) => (
          <li key={c.name}>
            <code className="break-all">{c.name}</code>: {c.purpose} <span className="text-muted">Masa berlaku: {c.lifetime}.</span>
          </li>
        ))}
      </ul>
      <p>
        Di situs yang memakai HTTPS, nama cookie sesi diawali <code>__Secure-</code>. Selain cookie, web ini menyimpan
        progres, pengaturan tema, dan sesi ujian yang sedang berjalan di localStorage browser dengan awalan{" "}
        <code>belajar-utbk:</code>, serta cache halaman untuk dipakai saat offline. Semuanya bisa dihapus lewat pengaturan
        browser atau tombol hapus data di <Link href="/pengaturan">Pengaturan</Link>.
      </p>

      <h2 id="pihak-ketiga">Layanan pihak ketiga</h2>
      <ul>
        <li>
          <strong>Vercel</strong>: hosting web dan log permintaan.
        </li>
        <li>
          <strong>Neon</strong>: database Postgres tempat akun dan progres disimpan.
        </li>
        <li>
          <strong>Google</strong>: hanya kalau kamu memilih masuk dengan Google. Google mengetahui bahwa kamu masuk ke{" "}
          {SITE_NAME}; pemakaian datamu oleh Google diatur kebijakan privasi Google.
        </li>
      </ul>
      <p>
        Server layanan ini bisa berada di luar Indonesia. Font dan rumus matematika dimuat dari server {SITE_NAME} sendiri,
        bukan dari pihak ketiga.
      </p>

      <h2 id="usia">Pengguna di bawah 18 tahun</h2>
      <p>
        {SITE_NAME} dibuat untuk siswa SMA/sederajat, dan banyak di antaranya belum berusia 18 tahun. Kalau kamu belum
        berusia 18 tahun, minta izin orang tua atau wali sebelum membuat akun. Mode tamu bisa dipakai tanpa akun karena
        progresnya tidak dikirim ke server. Orang tua atau wali yang ingin akun anaknya dihapus bisa memakai fitur hapus
        akun bersama anaknya.
      </p>

      <h2 id="hak">Hak kamu atas data</h2>
      <ul>
        <li>
          <strong>Melihat dan mengunduh:</strong> profil tampil di halaman <Link href="/akun">Akun</Link>; progres bisa
          diekspor sebagai file JSON di <Link href="/pengaturan">Pengaturan</Link>.
        </li>
        <li>
          <strong>Menghapus akun:</strong> tombol <em>Hapus akun</em> di halaman Akun langsung menghapus akun, sesi,
          tautan Google, dan seluruh progres di server. Penghapusan tidak bisa dibatalkan.
        </li>
        <li>
          <strong>Menghapus data di perangkat:</strong> tombol hapus progres di Pengaturan, atau hapus data situs di
          browser.
        </li>
        <li>
          <strong>Berhenti memakai Google:</strong> tautan Google bisa dilepas di halaman Akun selama akun masih punya
          password.
        </li>
      </ul>
      <p>
        Data akun disimpan selama akunnya ada. Kalau akun dihapus, datanya ikut terhapus dari database; salinan cadangan
        di penyedia database terhapus sendiri sesuai siklus cadangannya.
      </p>
      <LegalContact prefix="Pertanyaan atau permintaan terkait data bisa dikirim ke" />

      <h2 id="keamanan">Keamanan</h2>
      <p>
        Koneksi memakai HTTPS, password disimpan sebagai hash, cookie sesi tidak bisa dibaca skrip, dan percobaan masuk
        dibatasi. Tidak ada sistem yang sepenuhnya kebal, jadi pakai password yang tidak kamu pakai di tempat lain.
      </p>

      <h2 id="perubahan">Perubahan kebijakan</h2>
      <p>
        Kalau kebijakan ini berubah, tanggal di bagian atas halaman ikut diperbarui. Lihat juga{" "}
        <Link href="/ketentuan">Ketentuan Layanan</Link> dan <Link href="/tentang">Tentang</Link>.
      </p>
    </div>
  );
}

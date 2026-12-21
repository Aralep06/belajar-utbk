import type { Metadata } from "next";
import Link from "next/link";
import { LegalContact, LegalUpdated } from "@/components/legal/LegalMeta";
import { SITE_NAME } from "@/config/site";

export const metadata: Metadata = { title: "Ketentuan Layanan" };

export default function Page() {
  return (
    <div className="prose-baca space-y-4">
      <h1 className="font-sans text-3xl font-bold">Ketentuan Layanan</h1>
      <LegalUpdated />
      <p>
        Dengan memakai {SITE_NAME}, sebagai tamu maupun dengan akun, kamu menyetujui ketentuan berikut. Bacalah juga{" "}
        <Link href="/privasi">Kebijakan Privasi</Link>.
      </p>

      <h2>Layanan</h2>
      <p>
        {SITE_NAME} adalah web belajar mandiri untuk persiapan UTBK-SNBT yang gratis dan nonkomersial: tidak ada biaya,
        langganan, pembelian, atau iklan. {SITE_NAME} <strong>bukan situs resmi SNPMB</strong> dan tidak berafiliasi
        dengan SNPMB, BPPP, atau kementerian mana pun. Informasi resmi pendaftaran dan jadwal hanya ada di situs SNPMB.
      </p>

      <h2>Tidak ada jaminan hasil</h2>
      <p>
        Materi dan soal disusun dengan teliti, tetapi bisa saja ada kekeliruan. Format soal mengikuti ketentuan yang
        diketahui saat ini dan bisa berbeda dari ujian sebenarnya. Skor di web ini adalah persentase benar dan estimasi
        sederhana, bukan skor IRT resmi UTBK, dan tidak menjamin hasil ujian atau kelulusan seleksi mana pun.
      </p>

      <h2>Akun</h2>
      <ul>
        <li>Kamu boleh belajar tanpa akun lewat mode tamu.</li>
        <li>
          Kalau membuat akun, isi data yang benar, jaga kerahasiaan password, dan jangan memakai akun orang lain.
        </li>
        <li>Kalau kamu belum berusia 18 tahun, buat akun dengan sepengetahuan dan izin orang tua atau wali.</li>
        <li>
          Kamu bisa menghapus akunmu kapan saja dari halaman <Link href="/akun">Akun</Link>.
        </li>
      </ul>

      <h2>Pemakaian yang wajar</h2>
      <p>Jangan memakai {SITE_NAME} untuk:</p>
      <ul>
        <li>mengganggu atau membebani layanan, misalnya dengan permintaan otomatis berlebihan;</li>
        <li>mencoba masuk ke akun atau data milik orang lain;</li>
        <li>menyalin isi web untuk dijual atau dipakai secara komersial.</li>
      </ul>
      <p>Akun yang melanggar ketentuan ini dapat dibatasi atau dihapus.</p>

      <h2>Hak cipta konten</h2>
      <p>
        Materi, bacaan, soal latihan, dan tryout ditulis khusus untuk {SITE_NAME}; boleh dipakai untuk belajar pribadi.
        Soal UTBK-SNBT tahun sebelumnya di halaman <Link href="/soal-snbt">Soal SNBT</Link> berasal dari sumber luar dan
        tunduk pada lisensi sumbernya, yang dicantumkan di halaman tersebut dan di <Link href="/tentang">Tentang</Link>.
      </p>

      <h2>Ketersediaan</h2>
      <p>
        Layanan disediakan apa adanya. Web bisa sesekali tidak tersedia, berubah, atau dihentikan. Simpan cadangan progres
        lewat ekspor di <Link href="/pengaturan">Pengaturan</Link> kalau progres itu penting bagimu.
      </p>

      <h2>Perubahan ketentuan</h2>
      <p>Ketentuan ini bisa diperbarui; tanggal di bagian atas halaman menunjukkan versi terakhir.</p>
      <LegalContact prefix="Pertanyaan tentang ketentuan ini bisa dikirim ke" />
    </div>
  );
}

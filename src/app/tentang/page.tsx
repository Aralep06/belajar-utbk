import Link from "next/link";
import { SITE_NAME } from "@/config/site";
import { PTN_DATA_YEAR, PTN_SOURCE } from "@/config/ptn";
import { SOURCES } from "@/config/sources";
import { EXAM_FORMAT, SUBTESTS, formatMinutes, totalMinutes, totalQuestions } from "@/config/subtests";

export const metadata = { title: "Tentang" };

export default function Page() {
  return (
    <div className="prose-baca space-y-4">
      <h1 className="font-sans text-3xl font-bold">Tentang {SITE_NAME}</h1>
      <p>
        {SITE_NAME} adalah web belajar mandiri untuk siswa kelas 12 yang menyiapkan UTBK-SNBT. Isinya materi
        fundamental, pembahasan per topik, latihan soal, dan tryout.
      </p>
      <p className="rounded-xl border-l-4 border-accent bg-accent-soft p-4 font-sans">
        <strong>{SITE_NAME} bukan situs resmi SNPMB</strong> dan tidak berafiliasi dengan SNPMB, BPPP, atau
        kementerian mana pun. Informasi resmi UTBK-SNBT hanya ada di situs SNPMB.
      </p>
      <h2>Format yang dipakai</h2>
      <p>
        Komposisi soal mengikuti format {EXAM_FORMAT}: {SUBTESTS.length} subtes, {totalQuestions()} soal,{" "}
        {formatMinutes(totalMinutes())}. Waktu per subtes belum diumumkan SNPMB, jadi memakai pembagian tahun sebelumnya.
      </p>
      <h2>Tentang soal dan skor</h2>
      <p>
        Materi, teks bacaan, soal latihan per topik, dan paket tryout ditulis khusus untuk web ini. Gaya dan tingkat
        kesulitannya meniru UTBK, tetapi bukan soal asli UTBK. Skor yang ditampilkan adalah persentase benar dan estimasi
        sederhana, bukan skor IRT resmi UTBK.
      </p>
      <p>
        Halaman <Link href="/soal-snbt">Soal SNBT</Link> berisi soal UTBK-SNBT tahun sebelumnya yang dikumpulkan ulang peserta.
        Pembahasannya ditulis untuk web ini. Sumbernya:
      </p>
      <ul>
        {SOURCES.map((s) => (
          <li key={s.id}>
            <strong>{s.title}</strong>, disusun <a href={s.url}>{s.author}</a> ({s.license}). {s.note}
          </li>
        ))}
      </ul>
      <h2>Data PTN dan program studi</h2>
      <p>
        Kuota dan peminat di pilihan target berasal dari data {PTN_SOURCE.origin} {PTN_DATA_YEAR} yang diolah{" "}
        <a href={PTN_SOURCE.url}>{PTN_SOURCE.author}</a>. Angkanya bisa berubah, jadi cek lagi di situs SNPMB sebelum
        mendaftar. Target skor kamu isi sendiri; web ini tidak menghitung skor aman per prodi.
      </p>
      <p>Web ini nonkomersial: tidak dijual, tidak berbayar, dan tidak memasang iklan.</p>
      <h2>Data kamu</h2>
      <p>
        Kamu bisa belajar sebagai tamu atau dengan akun. Sebagai tamu, progres hanya tersimpan di browser yang kamu
        pakai. Dengan akun, progres juga disimpan di server supaya bisa dibuka di perangkat lain. Akun hanya menyimpan
        nama, email, dan progres belajar; password disimpan dalam bentuk hash, dan tidak ada data yang dijual atau
        dibagikan. Menu Pengaturan juga bisa mengekspor cadangan progres,
        dan akun bisa dihapus kapan saja dari halaman Akun. Rinciannya ada di{" "}
        <Link href="/privasi">Kebijakan Privasi</Link> dan <Link href="/ketentuan">Ketentuan Layanan</Link>.
      </p>
    </div>
  );
}

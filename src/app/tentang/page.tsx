import { SITE_NAME } from "@/config/site";
import { SUBTESTS, formatMinutes, totalMinutes, totalQuestions } from "@/config/subtests";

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
        Komposisi soal mengikuti format UTBK-SNBT 2026: {SUBTESTS.length} subtes, {totalQuestions()} soal,{" "}
        {formatMinutes(totalMinutes())}. Format ini akan diperbarui setelah SNPMB merilis ketentuan 2027.
      </p>
      <h2>Tentang soal dan skor</h2>
      <p>
        Semua materi, teks bacaan, dan soal ditulis khusus untuk web ini. Gaya dan tingkat kesulitannya meniru UTBK,
        tetapi bukan soal asli UTBK. Skor yang ditampilkan adalah persentase benar dan estimasi sederhana, bukan skor
        IRT resmi UTBK.
      </p>
      <h2>Data kamu</h2>
      <p>
        Tidak ada akun dan tidak ada server. Progres hanya tersimpan di browser yang kamu pakai. Gunakan menu
        Pengaturan untuk mengekspor cadangan.
      </p>
    </div>
  );
}

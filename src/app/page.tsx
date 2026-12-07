import { SITE_NAME } from "@/config/site";
import {
  SUBTESTS,
  formatMinutes,
  secondsPerQuestion,
  totalMinutes,
  totalQuestions,
} from "@/config/subtests";

// Halaman sementara Fase 0: hanya menampilkan isi konfigurasi subtes.
export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{SITE_NAME}</h1>
      <p className="mt-2 text-sm opacity-70">Fase 0: fondasi. Data di bawah dibaca dari konfigurasi subtes.</p>
      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="py-2">Subtes</th>
            <th>Soal</th>
            <th>Waktu</th>
            <th>Detik/soal</th>
            <th>Topik</th>
          </tr>
        </thead>
        <tbody>
          {SUBTESTS.map((s) => (
            <tr key={s.id} className="border-b border-black/10">
              <td className="py-2">
                {s.name} <span className="opacity-60">({s.group})</span>
              </td>
              <td>{s.questions}</td>
              <td>{formatMinutes(s.minutes)}</td>
              <td>{Math.round(secondsPerQuestion(s))}</td>
              <td>{s.topics.length}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-semibold">
            <td className="py-2">Total</td>
            <td>{totalQuestions()}</td>
            <td>{formatMinutes(totalMinutes())}</td>
            <td />
            <td>{SUBTESTS.reduce((n, s) => n + s.topics.length, 0)}</td>
          </tr>
        </tfoot>
      </table>
    </main>
  );
}

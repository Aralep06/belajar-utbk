import Link from "next/link";
import { SourceCredit } from "@/components/SourceCredit";
import { getSubtest } from "@/config/subtests";
import { getRealBanks } from "@/lib/content/load";

export const metadata = { title: "Soal SNBT" };

export default function Page() {
  const banks = getRealBanks();
  const sources = [...new Set(banks.map((b) => b.source))];
  return (
    <div className="space-y-8">
      <header className="max-w-3xl space-y-3">
        <h1 className="text-3xl font-bold">Soal SNBT</h1>
        <p className="text-lg">
          Soal UTBK-SNBT dari tahun sebelumnya yang dikumpulkan ulang oleh peserta, dikelompokkan per sesi ujian. Kerjakan
          satu sesi seperti ujian sungguhan, lalu baca pembahasannya. Soal yang salah masuk ke bank kesalahan.
        </p>
        <div className="space-y-1 rounded-xl border-l-4 border-accent bg-accent-soft/60 p-4">
          {sources.map((s) => (
            <SourceCredit key={s} source={s} long />
          ))}
          <p className="text-sm text-muted">
            Pembahasan dan alasan tiap opsi salah ditulis untuk web ini. Soal yang kuncinya diragukan atau tidak lengkap tidak dimasukkan.
          </p>
        </div>
      </header>
      {banks.length === 0 && <p className="text-muted">Belum ada soal.</p>}
      {banks.map((b) => {
        const def = getSubtest(b.subtest);
        const total = b.sets.reduce((n, s) => n + s.questions.length, 0);
        return (
          <section key={b.id} className="space-y-3">
            <h2 className="text-xl font-bold">
              {def.name} <span className="text-base font-normal text-muted">· {total} soal</span>
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {b.sets.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/soal-snbt/${s.id}`}
                    className="flex h-full flex-col rounded-xl border border-line bg-surface p-4 transition-colors hover:border-brand"
                  >
                    <span className="font-semibold">{s.title}</span>
                    <span className="text-sm text-muted">{s.questions.length} soal</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

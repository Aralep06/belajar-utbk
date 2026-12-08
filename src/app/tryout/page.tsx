import Link from "next/link";
import { TryoutHistory } from "@/components/ujian/Tryout";
import { SUBTESTS, formatMinutes, totalMinutes, totalQuestions } from "@/config/subtests";
import { getTryouts } from "@/lib/content/load";

export const metadata = { title: "Tryout" };

export default function Page() {
  const tryouts = getTryouts();
  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl font-bold">Tryout</h1>
        <p className="text-lg">
          Simulasi lengkap {SUBTESTS.length} subtes: {totalQuestions()} soal dalam {formatMinutes(totalMinutes())}, dengan tampilan
          ala CBT. Setiap subtes punya timer sendiri, dan subtes yang sudah lewat tidak bisa dibuka lagi.
        </p>
      </div>
      {tryouts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-5 text-muted">Paket tryout sedang disiapkan.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {tryouts.map((t) => (
            <li key={t.id} className="space-y-3 rounded-xl border border-line bg-surface p-5">
              <h2 className="text-xl font-bold">{t.title}</h2>
              <p className="text-muted">
                {t.subtests.reduce((n, s) => n + s.questions.length, 0)} soal · {formatMinutes(totalMinutes())}
              </p>
              <Link href={`/tryout/${t.id}`} className="inline-block rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
                Buka paket
              </Link>
            </li>
          ))}
        </ul>
      )}
      <TryoutHistory titles={Object.fromEntries(tryouts.map((t) => [t.id, t.title]))} />
    </div>
  );
}

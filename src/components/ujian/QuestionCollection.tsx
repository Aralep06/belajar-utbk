"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PracticeQuestion, StimulusBox } from "@/components/soal/TopicPractice";
import { SUBTESTS, SUBTEST_IDS } from "@/config/subtests";
import { fetchRealBank, fetchSubtestBundle, fetchTryout, useLoad, type ClientBundle } from "@/lib/content/client";
import { mistakeIds } from "@/lib/progress/stats";
import { getProgress, useHydrated, useProgress } from "@/lib/progress/store";
import type { Question } from "@/lib/schema";

/** Sumber data untuk satu ID soal: paket tryout, bank soal asli, atau subtes latihan (dari awalan ID). */
function sourceOf(id: string, tryoutIds: string[], realBankIds: string[]): string | null {
  const t = tryoutIds.find((p) => id.startsWith(`${p}-`));
  if (t) return `tryout:${t}`;
  const r = realBankIds.find((p) => id.startsWith(`${p}-`));
  if (r) return `asli:${r}`;
  const s = SUBTEST_IDS.find((x) => id.startsWith(`${x}-`));
  return s ? `soal:${s}` : null;
}

async function loadSources(sources: string[]): Promise<ClientBundle> {
  const bundles = await Promise.all(
    sources.map(async (src) => {
      const [kind, id] = src.split(":");
      if (kind === "soal") return fetchSubtestBundle(id);
      if (kind === "asli") return fetchRealBank(id);
      const t = await fetchTryout(id);
      return { questions: t.tryout.subtests.flatMap((s) => s.questions), stimuli: t.stimuli };
    }),
  );
  return {
    questions: bundles.flatMap((b) => b.questions),
    stimuli: Object.assign({}, ...bundles.map((b) => b.stimuli)),
  };
}

interface Props {
  kind: "kesalahan" | "bookmark";
  tryoutIds: string[];
  realBankIds: string[];
}

/** Bank kesalahan dan bookmark: soal dikerjakan ulang satu per satu dengan pembahasan langsung. */
export function QuestionCollection({ kind, tryoutIds, realBankIds }: Props) {
  const hydrated = useHydrated();
  const progress = useProgress();
  const [stillWrong, setStillWrong] = useState(true);
  const [filter, setFilter] = useState<string>("semua");
  // daftar dibekukan saat dibuka, supaya soal tidak hilang tepat setelah dijawab benar
  const [ids, setIds] = useState<string[] | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    const p = getProgress();
    setIds(kind === "kesalahan" ? mistakeIds(p, stillWrong) : [...p.bookmarks].reverse());
  }, [hydrated, kind, stillWrong]);

  const sources = [...new Set((ids ?? []).map((id) => sourceOf(id, tryoutIds, realBankIds)).filter((s): s is string => s !== null))].sort();
  const data = useLoad(ids === null ? null : sources.join(","), () => loadSources(sources));

  if (!hydrated || ids === null) return <p className="text-muted">Memuat ...</p>;

  const header =
    kind === "kesalahan" ? (
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Tampilkan" className="flex gap-1">
          {[
            { v: true, label: "Masih salah" },
            { v: false, label: "Semua yang pernah salah" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={stillWrong === o.v}
              onClick={() => setStillWrong(o.v)}
              className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                stillWrong === o.v ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIds(mistakeIds(getProgress(), stillWrong))}
          className="text-sm text-muted underline underline-offset-4"
        >
          Perbarui daftar
        </button>
      </div>
    ) : null;

  if (ids.length === 0)
    return (
      <div className="space-y-4">
        {header}
        <p className="rounded-xl border border-dashed border-line p-5 text-muted">
          {kind === "kesalahan"
            ? stillWrong
              ? "Tidak ada soal yang masih salah. Mantap!"
              : "Belum ada soal yang pernah dijawab salah."
            : "Belum ada soal yang ditandai. Tekan ☆ Tandai di soal mana pun untuk menyimpannya di sini."}
        </p>
        <Link href="/" className="font-semibold text-brand underline underline-offset-4">
          Kembali ke beranda
        </Link>
      </div>
    );

  if (data.status === "loading") return <p className="text-muted">Memuat soal ...</p>;
  if (data.status === "error") return <p className="text-bad">Soal gagal dimuat: {data.error}</p>;

  const byId = new Map(data.data.questions.map((q) => [q.id, q]));
  const questions = ids.map((id) => byId.get(id)).filter((q): q is Question => Boolean(q));
  const counts = new Map<string, number>();
  for (const q of questions) counts.set(q.subtest, (counts.get(q.subtest) ?? 0) + 1);
  const shown = questions.filter((q) => filter === "semua" || q.subtest === filter);
  const wrongCount = (id: string) => progress.attempts[id]?.filter((a) => a.answered && !a.correct).length ?? 0;

  return (
    <div className="space-y-5">
      {header}
      <div role="group" aria-label="Saring subtes" className="flex flex-wrap gap-1.5">
        {[{ id: "semua", label: `Semua (${questions.length})` }, ...SUBTESTS.filter((s) => counts.has(s.id)).map((s) => ({ id: s.id, label: `${s.shortName} (${counts.get(s.id)})` }))].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-3 py-1 text-sm font-semibold ${
              filter === f.id ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ol className="space-y-6">
        {shown.map((q, i) => {
          const st = q.stimulusId ? data.data.stimuli[q.stimulusId] : undefined;
          const sub = SUBTESTS.find((s) => s.id === q.subtest);
          const topic = sub?.topics.find((t) => t.slug === q.topic);
          return (
            <li key={q.id} className="space-y-3">
              <p className="text-sm text-muted">
                {sub?.shortName} ·{" "}
                <Link href={`/subtes/${q.subtest}/${q.topic}`} className="underline underline-offset-4">
                  {topic?.title ?? q.topic}
                </Link>
                {kind === "kesalahan" && ` · salah ${wrongCount(q.id)} kali`}
              </p>
              {st && (
                <details className="rounded-xl border border-line">
                  <summary className="cursor-pointer px-4 py-2 font-semibold">Tampilkan {st.title ? `"${st.title}"` : "teks/data soal"}</summary>
                  <StimulusBox stimulus={st} />
                </details>
              )}
              <PracticeQuestion question={q} number={i + 1} mode="ulang" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

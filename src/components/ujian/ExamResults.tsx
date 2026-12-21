"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RichText } from "@/components/RichText";
import { Explanation } from "@/components/soal/Explanation";
import { QuestionInput, emptyResponse } from "@/components/soal/QuestionInput";
import { BookmarkButton } from "@/components/soal/TopicPractice";
import { SUBTESTS, getTopic, isSubtestId, subtestLabel } from "@/config/subtests";
import { ESTIMATE_LABEL, formatDuration, summarize, summarizeBy, type QuestionOutcome, type Summary } from "@/lib/exam/score";
import type { Response } from "@/lib/grading";
import type { Question, Stimulus } from "@/lib/schema";

interface Props {
  outcomes: QuestionOutcome[];
  questions: Record<string, Question>;
  stimuli: Record<string, Stimulus>;
  responses: Record<string, Response>;
  doubtful: string[];
  /** tampilkan tabel per subtes (tryout) */
  bySubtest?: boolean;
}

const subtestName = (id: string) => subtestLabel(id);
const topicTitle = (subtest: string, slug: string) => (isSubtestId(subtest) ? getTopic(subtest, slug)?.title : undefined) ?? slug;

export function SummaryCards({ summary }: { summary: Summary }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-sm text-muted">Persentase benar</p>
        <p className="text-3xl font-bold tabular-nums">{summary.percent.toLocaleString("id-ID")}%</p>
        <p className="text-sm text-muted">
          {summary.correct} dari {summary.total} soal
        </p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-sm text-muted">Skor berbobot kesulitan</p>
        <p className="text-3xl font-bold tabular-nums">{summary.weighted.toLocaleString("id-ID")}</p>
        <p className="text-sm font-semibold text-accent-ink">{ESTIMATE_LABEL}</p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-sm text-muted">Benar · Salah · Kosong</p>
        <p className="text-3xl font-bold tabular-nums">
          <span className="text-ok">{summary.correct}</span> · <span className="text-bad">{summary.wrong}</span> ·{" "}
          <span className="text-muted">{summary.blank}</span>
        </p>
      </div>
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="text-sm text-muted">Waktu mengerjakan</p>
        <p className="text-3xl font-bold tabular-nums">{formatDuration(summary.timeMs)}</p>
        <p className="text-sm text-muted">
          rata-rata {formatDuration(summary.total ? summary.timeMs / summary.total : 0)} per soal
        </p>
      </div>
    </div>
  );
}

function Row({ label, s, href }: { label: string; s: Summary; href?: string }) {
  const weak = s.percent < 50;
  return (
    <tr className="border-b border-line">
      <th scope="row" className="py-2 pr-3 text-left font-normal">
        {href ? (
          <Link href={href} className="underline decoration-line underline-offset-4 hover:decoration-brand">
            {label}
          </Link>
        ) : (
          label
        )}
      </th>
      <td className="px-2 text-center tabular-nums text-ok">{s.correct}</td>
      <td className="px-2 text-center tabular-nums text-bad">{s.wrong}</td>
      <td className="px-2 text-center tabular-nums text-muted">{s.blank}</td>
      <td className={`px-2 text-right font-semibold tabular-nums ${weak ? "text-bad" : ""}`}>
        {s.percent.toLocaleString("id-ID")}%
      </td>
      <td className="hidden px-2 text-right tabular-nums sm:table-cell">{formatDuration(s.timeMs)}</td>
    </tr>
  );
}

function Table({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface p-4">
      <table className="w-full border-collapse text-sm">
        <caption className="mb-2 text-left text-lg font-bold">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-line text-muted">
            <th scope="col" className="py-2 pr-3 text-left font-semibold">
              Nama
            </th>
            <th scope="col" className="px-2 font-semibold">
              Benar
            </th>
            <th scope="col" className="px-2 font-semibold">
              Salah
            </th>
            <th scope="col" className="px-2 font-semibold">
              Kosong
            </th>
            <th scope="col" className="px-2 text-right font-semibold">
              %
            </th>
            <th scope="col" className="hidden px-2 text-right font-semibold sm:table-cell">
              Waktu
            </th>
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const FILTERS = [
  { id: "semua", label: "Semua" },
  { id: "salah", label: "Salah" },
  { id: "kosong", label: "Kosong" },
  { id: "ragu", label: "Ragu-ragu" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

/** Hasil sesi: ringkasan, analisis per subtes dan per topik, waktu per soal, lalu pembahasan lengkap. */
export function ExamResults({ outcomes, questions, stimuli, responses, doubtful, bySubtest = false }: Props) {
  const [filter, setFilter] = useState<Filter>("semua");
  const summary = useMemo(() => summarize(outcomes), [outcomes]);
  const perSubtest = useMemo(() => summarizeBy(outcomes, (o) => o.subtest), [outcomes]);
  const perTopic = useMemo(() => {
    const rank = (o: QuestionOutcome) => {
      const found = SUBTESTS.findIndex((s) => s.id === o.subtest);
      const si = found < 0 ? SUBTESTS.length : found; // subtes lama di riwayat ditaruh paling akhir
      const ti = SUBTESTS[found]?.topics.findIndex((t) => t.slug === o.topic) ?? 0;
      return si * 100 + ti;
    };
    const sorted = [...outcomes].sort((a, b) => rank(a) - rank(b));
    return summarizeBy(sorted, (o) => `${o.subtest}/${o.topic}`);
  }, [outcomes]);

  const shown = outcomes
    .map((o, i) => ({ o, n: i + 1 }))
    .filter(({ o }) =>
      filter === "salah" ? o.answered && !o.correct : filter === "kosong" ? !o.answered : filter === "ragu" ? doubtful.includes(o.id) : true,
    );

  return (
    <div className="space-y-8">
      <SummaryCards summary={summary} />
      <p className="text-sm text-muted">
        Skor berbobot memberi nilai 1 untuk soal mudah, 2 untuk sedang, dan 3 untuk sulit, lalu dibagi total bobot. Angka ini
        hanya gambaran kemajuan dan tidak dikonversi ke skala skor UTBK.
      </p>

      {bySubtest && perSubtest.length > 1 && (
        <Table caption="Per subtes">
          {perSubtest.map(({ key, summary: s }) => (
            <Row key={key} label={subtestName(key)} s={s} href={`/subtes/${key}`} />
          ))}
        </Table>
      )}

      <Table caption="Per topik">
        {perTopic.map(({ key, summary: s }) => {
          const [sub, slug] = key.split("/");
          const label = bySubtest ? `${subtestLabel(sub, true)}: ${topicTitle(sub, slug)}` : topicTitle(sub, slug);
          return <Row key={key} label={label} s={s} href={`/subtes/${sub}/${slug}`} />;
        })}
      </Table>

      <section aria-labelledby="pembahasan" className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="pembahasan" className="mr-auto text-2xl font-bold">
            Pembahasan
          </h2>
          <div role="group" aria-label="Saring soal" className="flex flex-wrap gap-1">
            {FILTERS.map((f) => (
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
        </div>
        {shown.length === 0 && <p className="text-muted">Tidak ada soal untuk saringan ini.</p>}
        <ol className="space-y-5">
          {shown.map(({ o, n }) => {
            const q = questions[o.id];
            if (!q) return null;
            const st = q.stimulusId ? stimuli[q.stimulusId] : undefined;
            const status = !o.answered ? "Kosong" : o.correct ? "Benar" : "Salah";
            const tone = !o.answered ? "text-muted" : o.correct ? "text-ok" : "text-bad";
            return (
              <li key={o.id}>
                <article className="space-y-3 rounded-xl border border-line bg-surface p-4 sm:p-5">
                  <header className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <h3 className="text-base font-bold text-ink">Soal {n}</h3>
                    <span className={`font-bold ${tone}`}>
                      {status}
                      {o.answered && o.partsTotal > 1 ? ` (${o.partsCorrect} dari ${o.partsTotal} bagian benar)` : ""}
                    </span>
                    {doubtful.includes(o.id) && <span className="font-semibold text-accent-ink">ragu-ragu</span>}
                    <span>{topicTitle(o.subtest, o.topic)}</span>
                    <span>waktu {formatDuration(o.timeMs)}</span>
                    <span className="ml-auto">
                      <BookmarkButton id={o.id} />
                    </span>
                  </header>
                  {st && (
                    <details className="rounded-lg border border-line">
                      <summary className="cursor-pointer px-3 py-2 font-semibold">Tampilkan {st.title ? `"${st.title}"` : "teks/data soal"}</summary>
                      <div className="p-3">
                        <RichText className="prose-baca" html={st.body} />
                      </div>
                    </details>
                  )}
                  <RichText className="text-[1.05rem] leading-relaxed" html={q.prompt} />
                  <QuestionInput question={q} response={responses[q.id] ?? emptyResponse(q)} onChange={() => {}} reveal disabled />
                  <Explanation question={q} />
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

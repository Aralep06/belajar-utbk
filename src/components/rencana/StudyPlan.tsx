"use client";

import Link from "next/link";
import { SUBTESTS, SUBTEST_IDS } from "@/config/subtests";
import { buildPlan, type PlanTopic, type PlanTopicInput } from "@/lib/plan";
import { effectiveUtbkDate, localDate, type Progress } from "@/lib/progress/model";
import { topicStats, type QuestionRef } from "@/lib/progress/stats";
import { useHydrated, useProgress } from "@/lib/progress/store";

/** Topik dianggap lemah bila diagnostik menandainya, atau akurasi latihannya di bawah 60% dari minimal 3 soal. */
export const WEAK_ACCURACY = 0.6;

export function planTopics(p: Progress, questions: QuestionRef[]): PlanTopicInput[] {
  return SUBTESTS.flatMap((s) =>
    s.topics.map((t) => {
      const st = topicStats(p, s.id, t.slug, questions);
      const diag = p.diagnostics[s.id]?.weak.includes(t.slug) ?? false;
      const lowAcc = st.attempted >= 3 && st.accuracy !== null && st.accuracy < WEAK_ACCURACY;
      return { subtest: s.id, slug: t.slug, kind: t.kind, percent: st.percent, weak: diag || lowAcc };
    }),
  );
}

function fmt(iso: string, withYear = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
}

function TopicGroups({ items, weak }: { items: PlanTopic[]; weak: Set<string> }) {
  const bySub = SUBTESTS.map((s) => ({ s, ts: items.filter((t) => t.subtest === s.id) })).filter((g) => g.ts.length);
  return (
    <ul className="space-y-2">
      {bySub.map(({ s, ts }) => (
        <li key={s.id}>
          <span className="mr-2 inline-block rounded bg-brand-soft px-1.5 text-xs font-bold text-brand">{s.shortName}</span>
          {ts.map((t, i) => {
            const title = s.topics.find((x) => x.slug === t.slug)?.title ?? t.slug;
            return (
              <span key={t.slug}>
                {i > 0 && ", "}
                <Link href={`/subtes/${s.id}/${t.slug}`} className="underline decoration-line underline-offset-4 hover:decoration-brand">
                  {title}
                </Link>
                {weak.has(`${s.id}/${t.slug}`) && <span className="text-bad" title="topik lemah"> *</span>}
              </span>
            );
          })}
        </li>
      ))}
    </ul>
  );
}

export function StudyPlan({ questions }: { questions: QuestionRef[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface-2" aria-label="Menyusun rencana" />;

  const today = localDate(new Date());
  const utbk = effectiveUtbkDate(progress.settings);
  const topics = planTopics(progress, questions);
  const weeks = buildPlan({ today, utbkDate: utbk.date, subtests: SUBTEST_IDS, focus: progress.settings.focus, topics });
  const weak = new Set(topics.filter((t) => t.weak).map((t) => `${t.subtest}/${t.slug}`));
  const focusNames = SUBTESTS.filter((s) => progress.settings.focus.includes(s.id)).map((s) => s.shortName);
  const done = topics.filter((t) => t.percent >= 100).length;
  const diagnosed = SUBTESTS.filter((s) => progress.diagnostics[s.id]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-3">
        <div className="mr-auto max-w-3xl space-y-2">
          <h1 className="text-3xl font-bold">Rencana belajar</h1>
          <p className="text-lg">
            Dari hari ini sampai UTBK {fmt(utbk.date, true)}
            {utbk.isEstimate && <span className="text-muted"> (perkiraan)</span>}: {weeks.length} minggu. Subtes fokus:{" "}
            {focusNames.length ? focusNames.join(", ") : "belum dipilih"}.
          </p>
          <p className="text-sm text-muted">
            Subtes fokus dijadwalkan lebih rapat. Topik fundamental selalu sebelum topik UTBK, dan topik lemah (bertanda *) dari
            diagnostik atau latihan didahulukan. {done} topik yang sudah tuntas tidak dijadwalkan lagi. Rencana menyesuaikan sendiri
            setiap kali progresmu berubah.
          </p>
        </div>
        <div className="no-print flex gap-2">
          <Link href="/pengaturan" className="rounded-lg border border-line px-4 py-2 font-semibold">
            Ubah tanggal dan fokus
          </Link>
          <button type="button" onClick={() => window.print()} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Cetak / simpan PDF
          </button>
        </div>
      </div>

      {diagnosed < SUBTESTS.length && (
        <p className="no-print rounded-xl border border-accent bg-accent-soft/40 p-4">
          Rencana lebih tepat setelah tes diagnostik. Sudah {diagnosed} dari {SUBTESTS.length} subtes:{" "}
          {SUBTESTS.filter((s) => !progress.diagnostics[s.id]).map((s, i) => (
            <span key={s.id}>
              {i > 0 && ", "}
              <Link href={`/subtes/${s.id}/diagnostik`} className="font-semibold text-brand underline underline-offset-4">
                {s.shortName}
              </Link>
            </span>
          ))}
          .
        </p>
      )}

      {weeks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-5 text-muted">
          Tanggal UTBK sudah lewat. Atur tanggal baru di <Link href="/pengaturan" className="underline">pengaturan</Link>.
        </p>
      ) : (
        <ol className="space-y-3">
          {weeks.map((w) => (
            <li key={w.index} className="plan-week rounded-xl border border-line bg-surface p-4">
              <div className="mb-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-lg font-bold">Minggu {w.index}</h2>
                <span className="text-muted">
                  {fmt(w.start)} – {fmt(w.end, true)}
                </span>
                {w.phase === "pemantapan" && (
                  <span className="rounded-full bg-accent-soft px-2 text-sm font-semibold">Pemantapan</span>
                )}
                {w.tryout && (
                  <Link href="/tryout" className="ml-auto rounded-full bg-brand-soft px-2 text-sm font-semibold text-brand">
                    Tryout lengkap
                  </Link>
                )}
              </div>
              {w.topics.length > 0 && <TopicGroups items={w.topics} weak={weak} />}
              {w.phase === "pemantapan" && (
                <div className="space-y-2">
                  {w.review.length > 0 && (
                    <>
                      <p className="text-sm font-semibold">Ulangi topik lemah:</p>
                      <TopicGroups items={w.review} weak={weak} />
                    </>
                  )}
                  <p className="text-sm text-muted">
                    Kerjakan ulang <Link href="/bank-kesalahan" className="underline">bank kesalahan</Link> dan latihan subtes berwaktu
                    untuk subtes fokus.
                  </p>
                </div>
              )}
              {w.phase === "belajar" && w.topics.length === 0 && (
                <p className="text-sm text-muted">Tidak ada topik baru. Pakai untuk latihan subtes berwaktu dan bank kesalahan.</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

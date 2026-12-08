"use client";

import Link from "next/link";
import type { SubtestId } from "@/config/subtests";
import { ProgressBar } from "@/components/ProgressBar";
import { computeStreak, daysUntil, effectiveUtbkDate } from "@/lib/progress/model";
import { subtestStats, weakestTopics, type QuestionRef } from "@/lib/progress/stats";
import { useHydrated, useProgress } from "@/lib/progress/store";
import { summarize } from "@/lib/exam/score";

export interface DashSubtest {
  id: SubtestId;
  name: string;
  shortName: string;
  topics: { slug: string; title: string }[];
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-surface p-5 ${className}`}>
      <h2 className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

export function Dashboard({ subtests, questions }: { subtests: DashSubtest[]; questions: QuestionRef[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const now = new Date();
  const { settings } = progress;
  const utbk = effectiveUtbkDate(settings);
  const days = daysUntil(utbk.date, now);
  const streak = computeStreak(progress.activeDays, now);

  const focus = new Set(settings.focus);
  const ordered = [...subtests].sort((a, b) => Number(focus.has(b.id)) - Number(focus.has(a.id)));
  const allTopics = subtests.flatMap((s) => s.topics.map((t) => ({ subtest: s.id, slug: t.slug })));
  const weak = weakestTopics(progress, allTopics, questions);
  const titleOf = (sub: string, slug: string) => subtests.find((s) => s.id === sub)?.topics.find((t) => t.slug === slug)?.title ?? slug;

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface-2" aria-label="Memuat progres" />;

  const hasTarget = settings.targetPtn || settings.targetProdi || settings.targetScore !== null;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Hitung mundur UTBK" className="md:col-span-1">
          <p className="text-5xl font-bold tabular-nums text-brand">{days >= 0 ? days : 0}</p>
          <p className="mt-1">hari lagi</p>
          <p className="mt-3 text-sm text-muted">
            {formatDate(utbk.date)}
            {utbk.isEstimate && (
              <>
                {" "}
                <span className="rounded bg-accent-soft px-1.5 py-0.5 font-semibold text-ink">perkiraan</span>
              </>
            )}
          </p>
          <Link href="/pengaturan" className="mt-2 inline-block text-sm text-brand underline underline-offset-4">
            Atur tanggal
          </Link>
        </Card>
        <Card title="Streak harian">
          <p className="text-5xl font-bold tabular-nums">{streak}</p>
          <p className="mt-1">hari berturut-turut</p>
          <p className="mt-3 text-sm text-muted">
            {streak === 0 ? "Kerjakan satu soal hari ini untuk memulai." : "Jaga terus, satu topik sehari sudah cukup."}
          </p>
        </Card>
        <Card title="Target">
          {hasTarget ? (
            <dl className="space-y-1">
              {settings.targetPtn && (
                <div>
                  <dt className="sr-only">PTN</dt>
                  <dd className="text-lg font-bold">{settings.targetPtn}</dd>
                </div>
              )}
              {settings.targetProdi && (
                <div>
                  <dt className="sr-only">Program studi</dt>
                  <dd>{settings.targetProdi}</dd>
                </div>
              )}
              {settings.targetScore !== null && (
                <div className="text-sm text-muted">
                  <dt className="inline">Target skor: </dt>
                  <dd className="inline font-semibold text-ink">{settings.targetScore}</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-muted">Belum ada target PTN, prodi, atau skor.</p>
          )}
          <Link href="/pengaturan" className="mt-2 inline-block text-sm text-brand underline underline-offset-4">
            {hasTarget ? "Ubah target" : "Isi target"}
          </Link>
        </Card>
      </div>

      <Card title="Progres per subtes">
        <ul className="space-y-4">
          {ordered.map((s) => {
            const st = subtestStats(progress, s.id, s.topics.map((t) => t.slug), questions);
            return (
              <li key={s.id}>
                <Link href={`/subtes/${s.id}`} className="group block">
                  <span className="mb-1 flex flex-wrap items-baseline gap-x-2">
                    <span className="font-semibold group-hover:text-brand">{s.name}</span>
                    {focus.has(s.id) && (
                      <span className="rounded-full bg-accent-soft px-2 text-xs font-semibold">fokus</span>
                    )}
                    <span className="ml-auto text-sm text-muted tabular-nums">
                      {st.topicsRead}/{st.topics} topik · {st.mastered}/{st.total} soal
                    </span>
                  </span>
                  <ProgressBar value={st.percent} label={`Progres ${s.name}`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Topik terlemah">
          {weak.length === 0 ? (
            <p className="text-muted">Kerjakan minimal 3 soal di satu topik supaya topik terlemahmu terlihat.</p>
          ) : (
            <ol className="space-y-2">
              {weak.map((w) => (
                <li key={`${w.subtest}/${w.slug}`} className="flex items-center gap-3">
                  <Link href={`/subtes/${w.subtest}/${w.slug}`} className="flex-1 underline-offset-4 hover:underline">
                    {titleOf(w.subtest, w.slug)}{" "}
                    <span className="text-sm text-muted">({w.subtest.toUpperCase()})</span>
                  </Link>
                  <span className="font-semibold text-bad tabular-nums">{Math.round(w.stats.accuracy! * 100)}%</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card title="Riwayat tryout">
          {progress.tryouts.length === 0 ? (
            <p className="text-muted">Belum ada tryout yang dikerjakan.</p>
          ) : (
            <ol className="space-y-1.5">
              {[...progress.tryouts].reverse().slice(0, 3).map((t) => {
                const s = summarize(t.outcomes);
                return (
                  <li key={t.runId} className="flex justify-between gap-3">
                    <Link href={`/tryout/${t.paket}/hasil?r=${encodeURIComponent(t.runId)}`} className="hover:underline">
                      {new Date(t.finishedAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                    </Link>
                    <span className="font-semibold tabular-nums">{s.percent.toLocaleString("id-ID")}% benar</span>
                  </li>
                );
              })}
            </ol>
          )}
          <Link href="/tryout" className="mt-2 inline-block text-sm text-brand underline underline-offset-4">
            Lihat tryout
          </Link>
        </Card>
      </div>
    </div>
  );
}

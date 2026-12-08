"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ExamResults } from "@/components/ujian/ExamResults";
import { ExamRunner } from "@/components/ujian/ExamRunner";
import { recordSession } from "@/components/ujian/SubtestPractice";
import { SUBTESTS, formatMinutes, totalMinutes, totalQuestions } from "@/config/subtests";
import { fetchTryout, useLoad } from "@/lib/content/client";
import { tryoutParts } from "@/lib/exam/compose";
import { ESTIMATE_LABEL, summarize } from "@/lib/exam/score";
import { startExam } from "@/lib/exam/session";
import { loadExam, useStoredExam } from "@/lib/exam/storage";
import { addTryoutResult, type TryoutResult } from "@/lib/progress/model";
import { setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import type { Question } from "@/lib/schema";

interface Meta {
  runId: string;
}

const sessionName = (paket: string) => `tryout-${paket}`;

function useTryoutData(paket: string) {
  const data = useLoad(paket, () => fetchTryout(paket));
  const byId: Record<string, Question> =
    data.status === "ready"
      ? Object.fromEntries(data.data.tryout.subtests.flatMap((s) => s.questions).map((q) => [q.id, q]))
      : {};
  return { data, byId };
}

export function TryoutRunner({ paket }: { paket: string }) {
  const router = useRouter();
  const [stored, setStored] = useStoredExam<Meta>(sessionName(paket));
  const { data, byId } = useTryoutData(paket);

  const start = () => {
    if (data.status !== "ready") return;
    const now = Date.now();
    setStored({ meta: { runId: `${paket}-${now}` }, state: startExam("tryout", tryoutParts(data.data.tryout), now) });
  };

  // simpan hasil sekali ketika tryout selesai, lalu buka halaman hasil
  useEffect(() => {
    if (!stored || stored.state.finishedAt === null || data.status !== "ready") return;
    const state = stored.state;
    const outcomes = recordSession(state, byId, "tryout");
    const result: TryoutResult = {
      runId: stored.meta.runId,
      paket,
      startedAt: new Date(state.startedAt).toISOString(),
      finishedAt: new Date(state.finishedAt!).toISOString(),
      outcomes,
      responses: state.responses,
      doubtful: state.doubtful,
    };
    setProgress((p) => addTryoutResult(p, result));
    setStored(null);
    router.push(`/tryout/${paket}/hasil?r=${encodeURIComponent(result.runId)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored, data.status]);

  if (data.status === "error") return <p className="text-bad">Paket tryout gagal dimuat: {data.error}</p>;
  if (stored === undefined || data.status === "loading") return <p className="text-muted">Memuat paket tryout ...</p>;
  const t = data.data.tryout;

  if (stored?.state.finishedAt) return <p className="text-muted">Menyimpan hasil ...</p>;
  if (stored)
    return (
      <ExamRunner
        title={t.title}
        state={stored.state}
        onChange={(state) => setStored({ ...stored, state })}
        questions={byId}
        stimuli={data.data.stimuli}
      />
    );

  const parts = tryoutParts(t);
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href="/tryout" className="underline underline-offset-4">
            Tryout
          </Link>
        </p>
        <h1 className="text-3xl font-bold">{t.title}</h1>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-lg">
        <li>
          {SUBTESTS.length} subtes berurutan, {totalQuestions()} soal, {formatMinutes(totalMinutes())}.
        </li>
        <li>Setiap bagian punya timer sendiri. Bagian yang sudah ditutup tidak bisa dibuka lagi.</li>
        <li>Penalaran Umum terbagi menjadi tiga bagian berurutan dengan timer masing-masing.</li>
        <li>Tandai soal &quot;ragu-ragu&quot; untuk diperiksa lagi sebelum bagian ditutup.</li>
        <li>Kalau halaman tertutup, buka lagi halaman ini untuk melanjutkan. Timer tetap berjalan.</li>
      </ul>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-line text-left text-muted">
            <th className="py-2">Bagian</th>
            <th className="py-2 text-right">Soal</th>
            <th className="py-2 text-right">Waktu</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.id} className="border-b border-line">
              <td className="py-2">{p.title}</td>
              <td className="py-2 text-right tabular-nums">{p.questionIds.length}</td>
              <td className="py-2 text-right tabular-nums">{formatMinutes((p.durationMs ?? 0) / 60_000)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={start} className="rounded-lg bg-brand px-5 py-2.5 text-lg font-semibold text-brand-ink">
        Mulai tryout
      </button>
    </div>
  );
}

export function TryoutResultView({ paket }: { paket: string }) {
  const params = useSearchParams();
  const progress = useProgress();
  const hydrated = useHydrated();
  const { data, byId } = useTryoutData(paket);
  const runId = params.get("r");
  const runs = progress.tryouts.filter((t) => t.paket === paket);
  const result = runId ? runs.find((t) => t.runId === runId) : runs.at(-1);

  if (!hydrated || data.status === "loading") return <p className="text-muted">Memuat hasil ...</p>;
  if (data.status === "error") return <p className="text-bad">Paket tryout gagal dimuat: {data.error}</p>;
  if (!result)
    return (
      <div className="space-y-3">
        <h1 className="text-3xl font-bold">Hasil tryout</h1>
        <p className="text-muted">Belum ada hasil untuk paket ini di perangkat ini.</p>
        <Link href={`/tryout/${paket}`} className="font-semibold text-brand underline underline-offset-4">
          Kerjakan tryout
        </Link>
      </div>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <p className="text-sm text-muted">
            Hasil tryout ·{" "}
            {new Date(result.finishedAt).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })}
          </p>
          <h1 className="text-3xl font-bold">{data.data.tryout.title}</h1>
        </div>
        <Link href="/tryout" className="rounded-lg border border-line px-4 py-2 font-semibold">
          Riwayat tryout
        </Link>
      </div>
      <ExamResults
        outcomes={result.outcomes}
        questions={byId}
        stimuli={data.data.stimuli}
        responses={result.responses}
        doubtful={result.doubtful}
        bySubtest
      />
    </div>
  );
}

/** Riwayat tryout dan sesi yang belum selesai. */
export function TryoutHistory({ titles }: { titles: Record<string, string> }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  const running = Object.keys(titles).filter((p) => loadExam(sessionName(p))?.state.finishedAt === null);
  const runs = [...progress.tryouts].reverse();
  return (
    <section className="space-y-3">
      {running.map((p) => (
        <p key={p} className="rounded-xl border-2 border-accent bg-accent-soft/40 p-4">
          Ada tryout yang belum selesai: <strong>{titles[p]}</strong>.{" "}
          <Link href={`/tryout/${p}`} className="font-semibold text-brand underline underline-offset-4">
            Lanjutkan
          </Link>
        </p>
      ))}
      <h2 className="text-2xl font-bold">Riwayat</h2>
      {runs.length === 0 ? (
        <p className="text-muted">Belum ada tryout yang dikerjakan.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-line text-left text-muted">
                <th className="py-2">Tanggal</th>
                <th className="py-2">Paket</th>
                <th className="py-2 text-right">Benar</th>
                <th className="py-2 text-right">%</th>
                <th className="py-2 text-right" title={ESTIMATE_LABEL}>
                  Estimasi*
                </th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => {
                const s = summarize(r.outcomes);
                return (
                  <tr key={r.runId} className="border-b border-line">
                    <td className="py-2">{new Date(r.finishedAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                    <td className="py-2">{titles[r.paket] ?? r.paket}</td>
                    <td className="py-2 text-right tabular-nums">
                      {s.correct}/{s.total}
                    </td>
                    <td className="py-2 text-right tabular-nums">{s.percent.toLocaleString("id-ID")}%</td>
                    <td className="py-2 text-right tabular-nums">{s.weighted.toLocaleString("id-ID")}</td>
                    <td className="py-2 text-right">
                      <Link href={`/tryout/${r.paket}/hasil?r=${encodeURIComponent(r.runId)}`} className="text-brand underline underline-offset-4">
                        Lihat hasil
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-sm text-muted">*{ESTIMATE_LABEL}.</p>
        </div>
      )}
    </section>
  );
}

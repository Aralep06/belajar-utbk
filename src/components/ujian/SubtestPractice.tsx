"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ExamResults } from "@/components/ujian/ExamResults";
import { ExamRunner } from "@/components/ujian/ExamRunner";
import { formatMinutes, getSubtest, type SubtestId } from "@/config/subtests";
import { fetchSubtestBundle, useLoad } from "@/lib/content/client";
import { pickPractice, practiceDurationMs } from "@/lib/exam/compose";
import { gradeExam } from "@/lib/exam/score";
import { startExam, type ExamState } from "@/lib/exam/session";
import { useStoredExam } from "@/lib/exam/storage";
import { recordAttempt } from "@/lib/progress/model";
import { getProgress, setProgress } from "@/lib/progress/store";
import type { Question } from "@/lib/schema";

interface Meta {
  recorded: boolean;
}

/** Pilihan jumlah soal: 10, separuh, dan jumlah asli subtes. */
export function countOptions(full: number): number[] {
  return [...new Set([10, Math.round(full / 2), full].filter((n) => n >= 5 && n <= full))].sort((a, b) => a - b);
}

export function outcomesOf(state: ExamState, questions: Record<string, Question>) {
  const ordered = state.parts.flatMap((p) => p.questionIds).map((id) => questions[id]).filter(Boolean);
  return gradeExam(ordered, state.responses, state.timeMs);
}

/** Catat semua jawaban sesi ke progres (dipanggil sekali per sesi). */
export function recordSession(state: ExamState, questions: Record<string, Question>, mode: "subtes" | "tryout" | "diagnostik") {
  const outs = outcomesOf(state, questions);
  const at = new Date(state.finishedAt ?? Date.now());
  setProgress((p) =>
    outs.reduce(
      (acc, o) =>
        recordAttempt(
          acc,
          o.id,
          { answered: o.answered, correct: o.correct, partsCorrect: o.partsCorrect, partsTotal: o.partsTotal },
          mode,
          at,
          o.timeMs,
        ),
      p,
    ),
  );
  return outs;
}

export function SubtestPractice({ subtest }: { subtest: SubtestId }) {
  const def = getSubtest(subtest);
  const name = `latihan-${subtest}`;
  const [stored, setStored] = useStoredExam<Meta>(name);
  const bundle = useLoad(subtest, () => fetchSubtestBundle(subtest));

  const byId: Record<string, Question> =
    bundle.status === "ready" ? Object.fromEntries(bundle.data.questions.map((q) => [q.id, q])) : {};

  const start = (count: number) => {
    if (bundle.status !== "ready") return;
    const seen = new Set(Object.keys(getProgress().attempts));
    const picked = pickPractice(subtest, bundle.data.questions, count, Math.random, seen);
    const state = startExam(
      "subtes",
      [{ id: subtest, title: def.name, subtest, durationMs: practiceDurationMs(subtest, picked.length), questionIds: picked.map((q) => q.id) }],
      Date.now(),
    );
    setStored({ meta: { recorded: false }, state });
  };

  // catat jawaban sekali ketika sesi selesai
  useEffect(() => {
    if (!stored || stored.state.finishedAt === null || stored.meta.recorded || bundle.status !== "ready") return;
    recordSession(stored.state, byId, "subtes");
    setStored({ ...stored, meta: { recorded: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored, bundle.status]);

  if (bundle.status === "error") return <p className="text-bad">Soal gagal dimuat: {bundle.error}</p>;
  if (stored === undefined || bundle.status === "loading") return <p className="text-muted">Memuat soal ...</p>;

  if (stored && stored.state.finishedAt === null)
    return (
      <ExamRunner
        title={`Latihan ${def.name}`}
        state={stored.state}
        onChange={(state) => setStored({ ...stored, state })}
        questions={byId}
        stimuli={bundle.data.stimuli}
        allowStop
      />
    );

  if (stored && stored.state.finishedAt !== null) {
    const outs = outcomesOf(stored.state, byId);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="mr-auto">
            <p className="text-sm text-muted">Hasil latihan berwaktu</p>
            <h1 className="text-3xl font-bold">{def.name}</h1>
          </div>
          <button type="button" onClick={() => setStored(null)} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Latihan lagi
          </button>
        </div>
        <ExamResults outcomes={outs} questions={byId} stimuli={bundle.data.stimuli} responses={stored.state.responses} doubtful={stored.state.doubtful} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href={`/subtes/${subtest}`} className="underline underline-offset-4">
            {def.name}
          </Link>
        </p>
        <h1 className="text-3xl font-bold">Latihan subtes berwaktu</h1>
      </div>
      <p className="text-lg">
        Soal campuran dari semua topik {def.shortName}, dengan waktu sesuai rasio asli: {def.questions} soal dalam{" "}
        {formatMinutes(def.minutes)}. Soal yang belum pernah kamu kerjakan didahulukan. Pembahasan muncul setelah sesi selesai.
      </p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {countOptions(def.questions).map((n) => (
          <li key={n}>
            <button
              type="button"
              onClick={() => start(n)}
              className="w-full rounded-xl border-2 border-line bg-surface p-4 text-left hover:border-brand focus-visible:border-brand"
            >
              <span className="block text-2xl font-bold">{n} soal</span>
              <span className="text-muted">{formatMinutes(Math.round(practiceDurationMs(subtest, n) / 30_000) / 2)}</span>
              {n === def.questions && <span className="mt-1 block text-sm font-semibold text-brand">Seperti ujian asli</span>}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        Timer tetap berjalan walaupun halaman ditutup, seperti ujian sungguhan. Selama latihan, menu situs disembunyikan.
      </p>
    </div>
  );
}

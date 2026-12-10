"use client";

import Link from "next/link";
import { useEffect } from "react";
import { SourceCredit } from "@/components/SourceCredit";
import { ExamResults } from "@/components/ujian/ExamResults";
import { ExamRunner } from "@/components/ujian/ExamRunner";
import { outcomesOf, recordSession } from "@/components/ujian/SubtestPractice";
import { formatMinutes, getSubtest, type SubtestId } from "@/config/subtests";
import { fetchRealBank, useLoad } from "@/lib/content/client";
import { practiceDurationMs } from "@/lib/exam/compose";
import { startExam } from "@/lib/exam/session";
import { useStoredExam } from "@/lib/exam/storage";
import type { Question } from "@/lib/schema";

interface Meta {
  recorded: boolean;
}

interface Props {
  bankId: string;
  setId: string;
  title: string;
  subtest: SubtestId;
  source: string;
}

/** Satu set soal asli (mis. satu sesi UTBK) dikerjakan berurutan dengan waktu sesuai rasio subtes. */
export function RealSetPractice({ bankId, setId, title, subtest, source }: Props) {
  const def = getSubtest(subtest);
  const [stored, setStored] = useStoredExam<Meta>(`asli-${setId}`);
  const bundle = useLoad(bankId, () => fetchRealBank(bankId));

  const set = bundle.status === "ready" ? bundle.data.bank.sets.find((s) => s.id === setId) : undefined;
  const byId: Record<string, Question> =
    bundle.status === "ready" ? Object.fromEntries(bundle.data.questions.map((q) => [q.id, q])) : {};
  const count = set?.questionIds.length ?? 0;
  const duration = practiceDurationMs(subtest, count);

  const start = () => {
    if (!set) return;
    const state = startExam(
      "subtes",
      [{ id: setId, title: def.name, subtest, durationMs: duration, questionIds: set.questionIds }],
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
  if (!set) return <p className="text-bad">Set soal tidak ditemukan.</p>;

  if (stored && stored.state.finishedAt === null)
    return (
      <ExamRunner
        title={title}
        state={stored.state}
        onChange={(state) => setStored({ ...stored, state })}
        questions={byId}
        stimuli={bundle.data.stimuli}
        allowStop
      />
    );

  if (stored && stored.state.finishedAt !== null)
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="mr-auto">
            <p className="text-sm text-muted">Hasil soal SNBT</p>
            <h1 className="text-3xl font-bold">{title}</h1>
          </div>
          <button type="button" onClick={() => setStored(null)} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Kerjakan lagi
          </button>
        </div>
        <ExamResults
          outcomes={outcomesOf(stored.state, byId)}
          questions={byId}
          stimuli={bundle.data.stimuli}
          responses={stored.state.responses}
          doubtful={stored.state.doubtful}
        />
        <SourceCredit source={source} long />
      </div>
    );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-muted">
          <Link href="/soal-snbt" className="underline underline-offset-4">
            Soal SNBT
          </Link>{" "}
          · {def.name}
        </p>
        <h1 className="text-3xl font-bold">{title}</h1>
      </div>
      <p className="text-lg">
        {count} soal dalam {formatMinutes(Math.round(duration / 30_000) / 2)}, mengikuti rasio waktu {def.shortName} ({def.questions} soal,{" "}
        {formatMinutes(def.minutes)}). Soal ditampilkan berurutan seperti di sumbernya. Pembahasan muncul setelah sesi selesai.
      </p>
      <button type="button" onClick={start} className="rounded-lg bg-brand px-5 py-2.5 text-lg font-semibold text-brand-ink">
        Mulai
      </button>
      <SourceCredit source={source} long />
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "@/components/Markdown";
import { QuestionInput, TYPE_LABEL, emptyResponse } from "@/components/soal/QuestionInput";
import { StimulusBox } from "@/components/soal/TopicPractice";
import { hasResponse } from "@/lib/grading";
import {
  answer,
  closePart,
  currentPart,
  currentQuestionId,
  finishExam,
  formatClock,
  goTo,
  isFinished,
  partCounts,
  remainingMs,
  resume,
  tick,
  toggleDoubt,
  type ExamState,
} from "@/lib/exam/session";
import type { Question, Stimulus } from "@/lib/schema";

interface Props {
  title: string;
  state: ExamState;
  onChange: (s: ExamState) => void;
  questions: Record<string, Question>;
  stimuli: Record<string, Stimulus>;
  /** tampilkan tombol untuk menghentikan seluruh sesi lebih awal (latihan dan diagnostik) */
  allowStop?: boolean;
}

/** Sembunyikan navigasi situs selama mode ujian. */
function useExamMode() {
  useEffect(() => {
    document.documentElement.dataset.exam = "1";
    return () => {
      delete document.documentElement.dataset.exam;
    };
  }, []);
}

/**
 * Tampilan ujian ala CBT. Komponen induk menyimpan state dan memproses hasil ketika
 * `finishedAt` terisi (oleh pengguna atau karena waktu habis).
 */
export function ExamRunner({ title, state, onChange, questions, stimuli, allowStop = false }: Props) {
  useExamMode();
  const [now, setNow] = useState(() => Date.now());
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState<"part" | "stop">("part");
  const stateRef = useRef(state);
  stateRef.current = state;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const questionTop = useRef<HTMLHeadingElement>(null);

  // lanjutkan sesi yang tersimpan, lalu jalankan timer
  useEffect(() => {
    onChangeRef.current(resume(stateRef.current, Date.now()));
    const t = window.setInterval(() => {
      const n = Date.now();
      setNow(n);
      const next = tick(stateRef.current, n);
      if (next !== stateRef.current) onChangeRef.current(next);
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  if (isFinished(state)) return <p className="text-muted">Menyimpan hasil ...</p>;

  const part = currentPart(state);
  const qid = currentQuestionId(state);
  const q = questions[qid];
  const left = remainingMs(state, now);
  const elapsed = now - (state.partStartedAt[state.partIndex] ?? now);
  const counts = partCounts(state, part, (id) => hasResponse(state.responses[id]));
  const last = state.partIndex === state.parts.length - 1;
  const doubt = state.doubtful.includes(qid);
  const n = part.questionIds.length;
  const stimulus = q?.stimulusId ? stimuli[q.stimulusId] : undefined;

  const go = (i: number) => {
    onChange(goTo(state, i, Date.now()));
    questionTop.current?.focus();
  };
  const ask = (kind: "part" | "stop") => {
    setConfirm(kind);
    dialog.current?.showModal();
  };
  const confirmYes = () => {
    dialog.current?.close();
    const t = Date.now();
    onChange(confirm === "stop" ? finishExam(state, t) : closePart(state, t));
    window.scrollTo({ top: 0 });
  };

  const warn = left !== null && left <= 5 * 60_000;
  const announce =
    left === null ? "" : left <= 60_000 ? "Sisa waktu kurang dari 1 menit." : warn ? "Sisa waktu kurang dari 5 menit." : "";

  return (
    <div className="space-y-4">
      <header className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-paper/95 px-4 py-3 backdrop-blur">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-muted">{title}</p>
          <h1 className="truncate text-lg font-bold">
            {part.title}
            {state.parts.length > 1 && (
              <span className="ml-2 text-sm font-normal text-muted">
                bagian {state.partIndex + 1} dari {state.parts.length}
              </span>
            )}
          </h1>
        </div>
        <div
          role="timer"
          aria-label={left === null ? "Waktu berjalan" : "Sisa waktu"}
          className={`rounded-lg border-2 px-3 py-1 font-mono text-2xl font-bold tabular-nums ${
            warn ? "border-bad bg-bad-soft text-bad" : "border-line bg-surface"
          }`}
        >
          {left === null ? formatClock(elapsed) : formatClock(left)}
        </div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
        <section className="min-w-0 space-y-4" aria-label="Soal">
          {stimulus && <StimulusBox stimulus={stimulus} />}
          <article className="rounded-xl border border-line bg-surface p-4 sm:p-5">
            <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              <h2 ref={questionTop} tabIndex={-1} className="text-base font-bold text-ink outline-none">
                Soal {state.questionIndex + 1} dari {n}
              </h2>
              <span>{q ? TYPE_LABEL[q.type] : ""}</span>
            </header>
            {q ? (
              <>
                <Markdown className="mb-4 text-[1.05rem] leading-relaxed">{q.prompt}</Markdown>
                <QuestionInput
                  key={q.id}
                  question={q}
                  response={state.responses[q.id] ?? emptyResponse(q)}
                  onChange={(r) => onChange(answer(state, q.id, r))}
                />
              </>
            ) : (
              <p className="text-bad">Soal tidak ditemukan.</p>
            )}
          </article>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => go(state.questionIndex - 1)}
              disabled={state.questionIndex === 0}
              className="rounded-lg border border-line bg-surface px-4 py-2 font-semibold disabled:opacity-40"
            >
              ← Sebelumnya
            </button>
            <button
              type="button"
              aria-pressed={doubt}
              onClick={() => onChange(toggleDoubt(state, qid))}
              className={`rounded-lg border-2 px-4 py-2 font-semibold ${
                doubt ? "border-accent bg-accent-soft" : "border-line bg-surface"
              }`}
            >
              {doubt ? "Ragu-ragu ✓" : "Ragu-ragu"}
            </button>
            {q && hasResponse(state.responses[q.id]) && (
              <button
                type="button"
                onClick={() => onChange(answer(state, q.id, emptyResponse(q)))}
                className="rounded-lg px-3 py-2 text-sm text-muted underline underline-offset-4"
              >
                Kosongkan jawaban
              </button>
            )}
            <span className="flex-1" />
            {state.questionIndex < n - 1 ? (
              <button
                type="button"
                onClick={() => go(state.questionIndex + 1)}
                className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink"
              >
                Berikutnya →
              </button>
            ) : (
              <button type="button" onClick={() => ask("part")} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
                {last ? "Selesai dan kumpulkan" : "Selesai bagian ini"}
              </button>
            )}
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start" aria-label="Navigasi soal">
          <div className="rounded-xl border border-line bg-surface p-4">
            <h2 className="mb-3 font-bold">Nomor soal</h2>
            <ol className="grid grid-cols-5 gap-2">
              {part.questionIds.map((id, i) => {
                const answered = hasResponse(state.responses[id]);
                const d = state.doubtful.includes(id);
                const cur = i === state.questionIndex;
                const tone = d
                  ? "border-accent bg-accent-soft"
                  : answered
                    ? "border-brand bg-brand text-brand-ink"
                    : "border-line bg-paper";
                const status = [answered ? "sudah dijawab" : "belum dijawab", d ? "ragu-ragu" : ""].filter(Boolean).join(", ");
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={cur ? "step" : undefined}
                      aria-label={`Soal ${i + 1}, ${status}`}
                      className={`grid h-10 w-full place-items-center rounded-md border-2 text-sm font-bold tabular-nums ${tone} ${
                        cur ? "ring-2 ring-ink ring-offset-2 ring-offset-surface" : ""
                      }`}
                    >
                      {i + 1}
                    </button>
                  </li>
                );
              })}
            </ol>
            <ul className="mt-4 space-y-1 text-sm text-muted">
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-sm bg-brand" /> Dijawab: {counts.answered}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-sm border border-accent bg-accent-soft" /> Ragu-ragu: {counts.doubtful}
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden className="size-3 rounded-sm border border-line bg-paper" /> Kosong: {counts.blank}
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={() => ask("part")}
            className="w-full rounded-lg border-2 border-brand px-4 py-2 font-semibold text-brand"
          >
            {last ? "Selesai dan kumpulkan" : "Selesai bagian ini"}
          </button>
          {allowStop && !last && (
            <button
              type="button"
              onClick={() => ask("stop")}
              className="w-full rounded-lg px-4 py-2 text-sm text-muted underline underline-offset-4"
            >
              Hentikan sesi dan lihat hasil
            </button>
          )}
          {state.parts.length > 1 && (
            <ol className="space-y-1 text-sm" aria-label="Urutan bagian">
              {state.parts.map((p, i) => (
                <li
                  key={p.id}
                  className={i === state.partIndex ? "font-bold" : i < state.partIndex ? "text-muted line-through" : "text-muted"}
                >
                  {i + 1}. {p.title}
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby="konfirmasi-judul"
        className="m-auto max-w-md rounded-xl border border-line bg-surface p-5 text-ink shadow-xl backdrop:bg-black/50"
      >
        <h2 id="konfirmasi-judul" className="mb-2 text-lg font-bold">
          {confirm === "stop" ? "Hentikan sesi?" : last ? "Kumpulkan jawaban?" : "Pindah ke bagian berikutnya?"}
        </h2>
        <p className="mb-2">
          {confirm === "stop"
            ? "Soal yang belum dikerjakan dihitung kosong."
            : last
              ? "Setelah dikumpulkan, jawaban tidak bisa diubah."
              : `Bagian ${part.title} akan ditutup dan tidak bisa dibuka lagi.`}
        </p>
        {(counts.blank > 0 || counts.doubtful > 0) && (
          <p className="mb-2 font-semibold text-bad">
            Di bagian ini masih ada {counts.blank} soal kosong dan {counts.doubtful} soal ragu-ragu.
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="rounded-lg border border-line px-4 py-2 font-semibold"
            autoFocus
          >
            Batal
          </button>
          <button type="button" onClick={confirmYes} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            {confirm === "stop" ? "Ya, hentikan" : last ? "Ya, kumpulkan" : "Ya, lanjut"}
          </button>
        </div>
      </dialog>
    </div>
  );
}

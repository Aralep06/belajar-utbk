"use client";

import { useState } from "react";
import { Markdown } from "@/components/Markdown";
import { Explanation } from "@/components/soal/Explanation";
import { QuestionInput, TYPE_LABEL, emptyResponse } from "@/components/soal/QuestionInput";
import { gradeQuestion, type GradeResult, type Response } from "@/lib/grading";
import { recordAttempt, toggleBookmark } from "@/lib/progress/model";
import { setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import type { Question, Stimulus } from "@/lib/schema";

const DIFFICULTY = { 1: "Mudah", 2: "Sedang", 3: "Sulit" } as const;

export function BookmarkButton({ id }: { id: string }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const on = hydrated && progress.bookmarks.includes(id);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setProgress((p) => toggleBookmark(p, id))}
      className="rounded-md px-2 py-1 text-sm text-muted hover:bg-surface-2"
    >
      {on ? "★ Ditandai" : "☆ Tandai"}
    </button>
  );
}

function hasAnswer(r: Response): boolean {
  switch (r.type) {
    case "mcq":
      return r.value !== null;
    case "multi":
      return r.value.length > 0;
    case "true-false":
      return r.value.some((v) => v !== null);
    case "short":
      return r.value.trim() !== "";
  }
}

export function PracticeQuestion({ question: q, number }: { question: Question; number: number }) {
  const [response, setResponse] = useState<Response>(() => emptyResponse(q));
  const [result, setResult] = useState<GradeResult | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  const check = () => {
    const r = gradeQuestion(q, response);
    setResult(r);
    const now = new Date();
    setProgress((p) => recordAttempt(p, q.id, r, "topik", now, startedAt ? now.getTime() - startedAt : undefined));
  };

  const partsInfo =
    result && result.partsTotal > 1 ? ` (${result.partsCorrect} dari ${result.partsTotal} bagian benar)` : "";

  return (
    <article className="rounded-xl border border-line bg-surface p-4 sm:p-5" aria-labelledby={`soal-${q.id}`}>
      <header className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <h3 id={`soal-${q.id}`} className="text-base font-bold text-ink">
          Soal {number}
        </h3>
        <span>{DIFFICULTY[q.difficulty]}</span>
        <span aria-hidden>·</span>
        <span>{TYPE_LABEL[q.type]}</span>
        <span className="ml-auto">
          <BookmarkButton id={q.id} />
        </span>
      </header>
      <Markdown className="mb-4 text-[1.05rem] leading-relaxed">{q.prompt}</Markdown>
      <div onFocusCapture={() => setStartedAt((s) => s ?? Date.now())}>
        <QuestionInput
          question={q}
          response={response}
          onChange={(r) => {
            setStartedAt((s) => s ?? Date.now());
            setResponse(r);
          }}
          reveal={result !== null}
          disabled={result !== null}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3" aria-live="polite">
        {result === null ? (
          <button
            type="button"
            onClick={check}
            disabled={!hasAnswer(response)}
            className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink disabled:opacity-40"
          >
            Cek jawaban
          </button>
        ) : (
          <>
            <p className={`font-bold ${result.correct ? "text-ok" : "text-bad"}`}>
              {result.correct ? "Benar!" : "Belum tepat"}
              {partsInfo}
            </p>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setResponse(emptyResponse(q));
                setStartedAt(null);
              }}
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-semibold hover:bg-surface-2"
            >
              Coba lagi
            </button>
          </>
        )}
      </div>
      {result && (
        <div className="mt-4">
          <Explanation question={q} />
        </div>
      )}
    </article>
  );
}

export function StimulusBox({ stimulus }: { stimulus: Stimulus }) {
  return (
    <section className="rounded-xl border-l-4 border-accent bg-accent-soft/50 p-4 sm:p-5" aria-label="Teks atau data soal">
      {stimulus.title && <h3 className="mb-2 font-bold">{stimulus.title}</h3>}
      <Markdown className="prose-baca">{stimulus.body}</Markdown>
    </section>
  );
}

/** Latihan topik: tanpa timer, jawaban langsung dicek, pembahasan muncul setelah menjawab. */
export function TopicPractice({ questions, stimuli }: { questions: Question[]; stimuli: Record<string, Stimulus> }) {
  if (questions.length === 0)
    return <p className="rounded-xl border border-dashed border-line p-5 text-muted">Soal latihan topik ini sedang disiapkan.</p>;
  return (
    <ol className="space-y-5">
      {questions.map((q, i) => {
        const showStimulus = q.stimulusId && q.stimulusId !== questions[i - 1]?.stimulusId;
        return (
          <li key={q.id} className="space-y-3">
            {showStimulus && stimuli[q.stimulusId!] && <StimulusBox stimulus={stimuli[q.stimulusId!]} />}
            <PracticeQuestion question={q} number={i + 1} />
          </li>
        );
      })}
    </ol>
  );
}

"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ExamResults } from "@/components/ujian/ExamResults";
import { ExamRunner } from "@/components/ujian/ExamRunner";
import { outcomesOf, recordSession } from "@/components/ujian/SubtestPractice";
import { getSubtest, getTopic, type SubtestId } from "@/config/subtests";
import { fetchSubtestBundle, useLoad } from "@/lib/content/client";
import { DIAGNOSTIC_SIZE, diagnosticRecommendation, pickDiagnostic } from "@/lib/exam/compose";
import { startExam } from "@/lib/exam/session";
import { useStoredExam } from "@/lib/exam/storage";
import { setDiagnostic } from "@/lib/progress/model";
import { setProgress, useHydrated, useProgress } from "@/lib/progress/store";
import type { Question } from "@/lib/schema";

interface Meta {
  recorded: boolean;
}

function TopicLinks({ subtest, slugs }: { subtest: SubtestId; slugs: string[] }) {
  return (
    <ol className="space-y-1.5">
      {slugs.map((slug) => {
        const t = getTopic(subtest, slug);
        return (
          <li key={slug} className="flex flex-wrap items-baseline gap-2">
            <Link href={`/subtes/${subtest}/${slug}`} className="font-semibold text-brand underline underline-offset-4">
              {t?.title ?? slug}
            </Link>
            <span className="text-sm text-muted">{t?.kind === "fundamental" ? "fundamental" : "topik UTBK"}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function Recommendation({ subtest, weak, strong }: { subtest: SubtestId; weak: string[]; strong: string[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="rounded-xl border-2 border-accent bg-accent-soft/40 p-4">
        <h2 className="mb-2 text-lg font-bold">Pelajari dulu</h2>
        {weak.length ? (
          <>
            <p className="mb-3 text-sm text-muted">Urutan disarankan: topik fundamental lebih dulu karena menjadi dasar topik UTBK.</p>
            <TopicLinks subtest={subtest} slugs={weak} />
          </>
        ) : (
          <p>Semua soal diagnostik benar. Lanjutkan dengan latihan subtes berwaktu.</p>
        )}
      </section>
      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="mb-2 text-lg font-bold">Sudah cukup baik</h2>
        {strong.length ? <TopicLinks subtest={subtest} slugs={strong} /> : <p className="text-muted">Belum ada.</p>}
        <p className="mt-3 text-sm text-muted">Satu soal per topik hanya gambaran awal. Topik lain tetap perlu dicek lewat latihan.</p>
      </section>
    </div>
  );
}

/** Tes diagnostik 10 soal campuran tanpa batas waktu, lalu rekomendasi topik. */
export function Diagnostic({ subtest }: { subtest: SubtestId }) {
  const def = getSubtest(subtest);
  const [stored, setStored] = useStoredExam<Meta>(`diagnostik-${subtest}`);
  const bundle = useLoad(subtest, () => fetchSubtestBundle(subtest));
  const progress = useProgress();
  const hydrated = useHydrated();
  const last = hydrated ? progress.diagnostics[subtest] : undefined;

  const byId: Record<string, Question> =
    bundle.status === "ready" ? Object.fromEntries(bundle.data.questions.map((q) => [q.id, q])) : {};

  const start = () => {
    if (bundle.status !== "ready") return;
    const picked = pickDiagnostic(subtest, bundle.data.questions, Math.random);
    setStored({
      meta: { recorded: false },
      state: startExam(
        "diagnostik",
        [{ id: subtest, title: `Diagnostik ${def.shortName}`, subtest, durationMs: null, questionIds: picked.map((q) => q.id) }],
        Date.now(),
      ),
    });
  };

  // catat jawaban dan rekomendasi sekali ketika sesi selesai
  useEffect(() => {
    if (!stored || stored.state.finishedAt === null || stored.meta.recorded || bundle.status !== "ready") return;
    const outs = recordSession(stored.state, byId, "diagnostik");
    const rec = diagnosticRecommendation(subtest, outs);
    setProgress((p) => setDiagnostic(p, subtest, { at: new Date(stored.state.finishedAt!).toISOString(), ...rec }));
    setStored({ ...stored, meta: { recorded: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored, bundle.status]);

  if (bundle.status === "error") return <p className="text-bad">Soal gagal dimuat: {bundle.error}</p>;
  if (stored === undefined || bundle.status === "loading") return <p className="text-muted">Memuat soal ...</p>;

  if (stored && stored.state.finishedAt === null)
    return (
      <ExamRunner
        title={`Tes diagnostik ${def.name}`}
        state={stored.state}
        onChange={(state) => setStored({ ...stored, state })}
        questions={byId}
        stimuli={bundle.data.stimuli}
      />
    );

  if (stored && stored.state.finishedAt !== null) {
    const outs = outcomesOf(stored.state, byId);
    const rec = diagnosticRecommendation(subtest, outs);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="mr-auto">
            <p className="text-sm text-muted">Hasil tes diagnostik</p>
            <h1 className="text-3xl font-bold">{def.name}</h1>
          </div>
          <Link href={`/subtes/${subtest}`} className="rounded-lg border border-line px-4 py-2 font-semibold">
            Ke halaman subtes
          </Link>
          <button type="button" onClick={() => setStored(null)} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Ulangi diagnostik
          </button>
        </div>
        <Recommendation subtest={subtest} {...rec} />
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
        <h1 className="text-3xl font-bold">Tes diagnostik</h1>
      </div>
      <p className="text-lg">
        {DIAGNOSTIC_SIZE} soal campuran dari topik-topik {def.shortName}, tanpa batas waktu. Hasilnya menunjukkan topik mana yang
        sebaiknya dipelajari lebih dulu, dan dipakai untuk menyusun rencana belajar.
      </p>
      <button type="button" onClick={start} className="rounded-lg bg-brand px-5 py-2.5 text-lg font-semibold text-brand-ink">
        Mulai diagnostik
      </button>
      {last && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold">
            Hasil terakhir ({new Date(last.at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })})
          </h2>
          <Recommendation subtest={subtest} weak={last.weak} strong={last.strong} />
        </section>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ProgressBar } from "@/components/ProgressBar";
import { topicStats, type QuestionRef } from "@/lib/progress/stats";
import { useHydrated, useProgress } from "@/lib/progress/store";

export interface TopicItem {
  slug: string;
  title: string;
  hasDoc: boolean;
  sectionTitle?: string;
}

export function TopicList({ subtest, topics, questions }: { subtest: string; topics: TopicItem[]; questions: QuestionRef[] }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {topics.map((t, i) => {
        const s = topicStats(progress, subtest, t.slug, questions);
        return (
          <li key={t.slug}>
            <Link
              href={`/subtes/${subtest}/${t.slug}`}
              className="flex h-full flex-col gap-2 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-brand"
            >
              <span className="flex items-start gap-2">
                <span className="font-serif text-muted">{i + 1}.</span>
                <span className="flex-1 font-semibold">{t.title}</span>
                {!t.hasDoc && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">segera</span>}
              </span>
              {t.sectionTitle && <span className="text-xs text-muted">{t.sectionTitle}</span>}
              <span className="mt-auto flex items-center gap-3 text-xs text-muted">
                <ProgressBar value={hydrated ? s.percent : 0} label={`Progres ${t.title}`} />
                <span className="shrink-0 tabular-nums">
                  {hydrated ? `${s.read ? "✓ dibaca · " : ""}${s.mastered}/${s.total} soal` : `0/${s.total} soal`}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

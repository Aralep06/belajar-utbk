"use client";

import { setTopicRead, topicKey } from "@/lib/progress/model";
import { setProgress, useHydrated, useProgress } from "@/lib/progress/store";

export function MarkReadButton({ subtest, topic }: { subtest: string; topic: string }) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const read = hydrated && Boolean(progress.topicsRead[topicKey(subtest, topic)]);
  return (
    <button
      type="button"
      aria-pressed={read}
      onClick={() => setProgress((p) => setTopicRead(p, subtest, topic, !read, new Date()))}
      className={`rounded-lg px-4 py-2 font-semibold ${read ? "bg-ok-soft text-ok" : "border border-line hover:bg-surface-2"}`}
    >
      {read ? "✓ Materi sudah dibaca" : "Tandai materi sudah dibaca"}
    </button>
  );
}

import { RichText } from "@/components/RichText";
import { SourceCredit } from "@/components/SourceCredit";
import type { Question } from "@/lib/schema";

/** Pembahasan langkah demi langkah plus alasan tiap opsi lain salah. */
export function Explanation({ question: q }: { question: Question }) {
  const wrong = q.whyWrong ? Object.entries(q.whyWrong).sort(([a], [b]) => a.localeCompare(b)) : [];
  return (
    <div className="space-y-4 rounded-lg border border-line bg-surface-2/60 p-4">
      <div>
        <h4 className="mb-2 font-bold">Pembahasan</h4>
        <RichText html={q.explanation} />
      </div>
      {wrong.length > 0 && (
        <div>
          <h4 className="mb-2 font-bold">Kenapa opsi lain salah</h4>
          <ul className="space-y-1.5">
            {wrong.map(([key, why]) => (
              <li key={key} className="flex gap-2">
                <span className="font-semibold">{key}.</span>
                <RichText inline html={why} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {q.source && <SourceCredit source={q.source} sourceRef={q.sourceRef} />}
    </div>
  );
}

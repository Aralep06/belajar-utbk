"use client";

import { Markdown } from "@/components/Markdown";
import type { Response } from "@/lib/grading";
import type { Question } from "@/lib/schema";

export function emptyResponse(q: Question): Response {
  switch (q.type) {
    case "mcq":
      return { type: "mcq", value: null };
    case "multi":
      return { type: "multi", value: [] };
    case "true-false":
      return { type: "true-false", value: (q.statements ?? []).map(() => null) };
    case "short":
      return { type: "short", value: "" };
  }
}

export const TYPE_LABEL: Record<Question["type"], string> = {
  mcq: "Pilihan ganda",
  multi: "Pilihan ganda kompleks: pilih semua jawaban yang benar",
  "true-false": "Tentukan benar atau salah tiap pernyataan",
  short: "Isian singkat: tulis jawaban berupa angka",
};

interface Props {
  question: Question;
  response: Response;
  onChange: (r: Response) => void;
  /** tampilkan kunci dan tandai jawaban benar/salah */
  reveal?: boolean;
  disabled?: boolean;
}

/** Input jawaban untuk keempat tipe soal. Dipakai di latihan topik dan (nanti) mode ujian. */
export function QuestionInput({ question: q, response, onChange, reveal = false, disabled = false }: Props) {
  const name = `jawaban-${q.id}`;

  if (q.type === "mcq" || q.type === "multi") {
    const multi = q.type === "multi";
    const picked = new Set(
      response.type === "mcq" ? (response.value ? [response.value] : []) : response.type === "multi" ? response.value : [],
    );
    const answer = new Set(Array.isArray(q.answer) ? q.answer : typeof q.answer === "string" ? [q.answer] : []);
    return (
      <fieldset className="space-y-2" disabled={disabled}>
        <legend className="sr-only">{TYPE_LABEL[q.type]}</legend>
        {q.options!.map((o) => {
          const isPicked = picked.has(o.key);
          const isKey = answer.has(o.key);
          const tone = reveal
            ? isKey
              ? "border-ok bg-ok-soft"
              : isPicked
                ? "border-bad bg-bad-soft"
                : "border-line"
            : isPicked
              ? "border-brand bg-brand-soft"
              : "border-line hover:border-brand/60";
          return (
            <label
              key={o.key}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 px-3 py-2.5 transition-colors has-[:disabled]:cursor-default ${tone}`}
            >
              <input
                type={multi ? "checkbox" : "radio"}
                name={name}
                value={o.key}
                checked={isPicked}
                onChange={() => {
                  if (multi) {
                    const next = new Set(picked);
                    if (next.has(o.key)) next.delete(o.key);
                    else next.add(o.key);
                    onChange({ type: "multi", value: [...next].sort() });
                  } else onChange({ type: "mcq", value: o.key });
                }}
                className="mt-1.5 size-4 accent-[var(--brand)]"
              />
              <span className="font-semibold">{o.key}.</span>
              <Markdown inline className="flex-1">
                {o.text}
              </Markdown>
              {reveal && isKey && <span className="text-sm font-semibold text-ok">Benar</span>}
              {reveal && isPicked && !isKey && <span className="text-sm font-semibold text-bad">Pilihanmu</span>}
            </label>
          );
        })}
      </fieldset>
    );
  }

  if (q.type === "true-false") {
    const values = response.type === "true-false" ? response.value : [];
    const set = (i: number, v: boolean) => {
      const next = [...values];
      next[i] = v;
      onChange({ type: "true-false", value: next });
    };
    return (
      <fieldset disabled={disabled} className="overflow-x-auto">
        <legend className="sr-only">{TYPE_LABEL[q.type]}</legend>
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-line text-sm text-muted">
              <th className="py-2 pr-3 font-semibold">Pernyataan</th>
              <th className="w-20 py-2 text-center font-semibold">Benar</th>
              <th className="w-20 py-2 text-center font-semibold">Salah</th>
            </tr>
          </thead>
          <tbody>
            {q.statements!.map((s, i) => {
              const v = values[i];
              const tone = reveal && v !== null && v !== undefined ? (v === s.correct ? "bg-ok-soft" : "bg-bad-soft") : "";
              return (
                <tr key={i} className={`border-b border-line ${tone}`}>
                  <td className="py-2.5 pr-3">
                    <Markdown inline>{s.text}</Markdown>
                    {reveal && (
                      <span className="ml-2 text-sm font-semibold text-muted">
                        (kunci: {s.correct ? "Benar" : "Salah"})
                      </span>
                    )}
                  </td>
                  {[true, false].map((opt) => (
                    <td key={String(opt)} className="text-center">
                      <input
                        type="radio"
                        name={`${name}-${i}`}
                        aria-label={`Pernyataan ${i + 1}: ${opt ? "Benar" : "Salah"}`}
                        checked={v === opt}
                        onChange={() => set(i, opt)}
                        className="size-4 accent-[var(--brand)]"
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </fieldset>
    );
  }

  const value = response.type === "short" ? response.value : "";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={name} className="font-semibold">
        Jawaban
      </label>
      <input
        id={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange({ type: "short", value: e.target.value })}
        className="w-40 rounded-lg border-2 border-line bg-surface px-3 py-2 text-lg focus:border-brand"
        placeholder="mis. 12,5"
      />
      {reveal && (
        <span className="font-semibold text-ok">
          Kunci: {typeof q.answer === "number" ? q.answer.toLocaleString("id-ID") : ""}
        </span>
      )}
    </div>
  );
}

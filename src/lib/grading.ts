import type { Question } from "@/lib/schema";

/** Jawaban pengguna per tipe soal. `null`/kosong berarti belum dijawab. */
export type Response =
  | { type: "mcq"; value: string | null }
  | { type: "multi"; value: string[] }
  | { type: "true-false"; value: (boolean | null)[] }
  | { type: "short"; value: string };

export interface GradeResult {
  answered: boolean;
  correct: boolean;
  /** bagian yang dijawab benar (opsi untuk multi, pernyataan untuk benar-salah) */
  partsCorrect: number;
  partsTotal: number;
}

/** true kalau pengguna sudah mengisi sesuatu (belum tentu lengkap). */
export function hasResponse(r: Response | undefined): boolean {
  if (!r) return false;
  switch (r.type) {
    case "mcq":
      return r.value !== null;
    case "multi":
      return r.value.length > 0;
    case "true-false":
      return r.value.some((v) => v !== null && v !== undefined);
    case "short":
      return r.value.trim() !== "";
  }
}

const EPSILON = 1e-9;

/**
 * Ubah isian pengguna menjadi angka. Koma dan titik sama-sama diterima sebagai
 * pemisah desimal, spasi diabaikan. Mengembalikan null kalau bukan angka.
 */
export function parseShortAnswer(input: string): number | null {
  const s = input.replace(/\s+/g, "").replace(",", ".");
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function gradeQuestion(q: Question, r: Response | undefined): GradeResult {
  const empty = (partsTotal: number): GradeResult => ({
    answered: false,
    correct: false,
    partsCorrect: 0,
    partsTotal,
  });

  switch (q.type) {
    case "mcq": {
      const v = r?.type === "mcq" ? r.value : null;
      if (!v) return empty(1);
      const ok = v === q.answer;
      return { answered: true, correct: ok, partsCorrect: ok ? 1 : 0, partsTotal: 1 };
    }
    case "multi": {
      const keys = q.options?.map((o) => o.key) ?? [];
      const picked = new Set(r?.type === "multi" ? r.value : []);
      if (picked.size === 0) return empty(keys.length);
      const answer = new Set(Array.isArray(q.answer) ? q.answer : []);
      const partsCorrect = keys.filter((k) => picked.has(k) === answer.has(k)).length;
      return {
        answered: true,
        correct: partsCorrect === keys.length,
        partsCorrect,
        partsTotal: keys.length,
      };
    }
    case "true-false": {
      const st = q.statements ?? [];
      const v = r?.type === "true-false" ? r.value : [];
      if (!v.some((x) => x !== null && x !== undefined)) return empty(st.length);
      const partsCorrect = st.filter((s, i) => v[i] === s.correct).length;
      return {
        answered: true,
        correct: partsCorrect === st.length,
        partsCorrect,
        partsTotal: st.length,
      };
    }
    case "short": {
      const raw = r?.type === "short" ? r.value : "";
      if (raw.trim() === "") return empty(1);
      const n = parseShortAnswer(raw);
      const ok = n !== null && typeof q.answer === "number" && Math.abs(n - q.answer) < EPSILON;
      return { answered: true, correct: ok, partsCorrect: ok ? 1 : 0, partsTotal: 1 };
    }
  }
}

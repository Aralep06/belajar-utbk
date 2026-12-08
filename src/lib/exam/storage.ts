"use client";

import { useCallback, useEffect, useState } from "react";
import { examKey } from "@/lib/progress/keys";
import type { ExamState } from "@/lib/exam/session";

/** Sesi yang tersimpan beserta data tambahan milik halaman (misalnya ID paket atau benih acak). */
export interface StoredExam<M> {
  meta: M;
  state: ExamState;
}

export function loadExam<M>(name: string): StoredExam<M> | null {
  try {
    const raw = window.localStorage.getItem(examKey(name));
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredExam<M>;
    return data && data.state && Array.isArray(data.state.parts) ? data : null;
  } catch {
    return null;
  }
}

export function saveExam<M>(name: string, data: StoredExam<M>): void {
  try {
    window.localStorage.setItem(examKey(name), JSON.stringify(data));
  } catch {
    // penyimpanan penuh atau diblokir: sesi tetap berjalan di memori
  }
}

export function clearExam(name: string): void {
  try {
    window.localStorage.removeItem(examKey(name));
  } catch {
    // abaikan
  }
}

/** Sesi tersimpan untuk satu halaman. `undefined` selama belum dibaca dari localStorage. */
export function useStoredExam<M>(name: string) {
  const [data, setData] = useState<StoredExam<M> | null | undefined>(undefined);
  useEffect(() => {
    // localStorage hanya ada di browser, jadi dibaca setelah komponen terpasang
    setData(loadExam<M>(name));
  }, [name]);
  const update = useCallback(
    (next: StoredExam<M> | null) => {
      setData(next);
      if (next) saveExam(name, next);
      else clearExam(name);
    },
    [name],
  );
  return [data, update] as const;
}

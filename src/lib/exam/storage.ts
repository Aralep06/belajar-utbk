"use client";

import { useCallback, useEffect, useState } from "react";
import { GUEST_SCOPE, examKey, legacyExamKey } from "@/lib/progress/keys";
import { getScope, useScope } from "@/lib/progress/store";
import type { ExamState } from "@/lib/exam/session";

/** Sesi yang tersimpan beserta data tambahan milik halaman (misalnya ID paket atau benih acak). */
export interface StoredExam<M> {
  meta: M;
  state: ExamState;
}

export function loadExam<M>(name: string): StoredExam<M> | null {
  try {
    const scope = getScope();
    // Sesi yang tersimpan sebelum mode dipisah tetap bisa dilanjutkan dalam mode tamu.
    const raw =
      window.localStorage.getItem(examKey(name, scope)) ??
      (scope === GUEST_SCOPE ? window.localStorage.getItem(legacyExamKey(name)) : null);
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredExam<M>;
    return data && data.state && Array.isArray(data.state.parts) ? data : null;
  } catch {
    return null;
  }
}

export function saveExam<M>(name: string, data: StoredExam<M>): void {
  try {
    window.localStorage.setItem(examKey(name, getScope()), JSON.stringify(data));
  } catch {
    // penyimpanan penuh atau diblokir: sesi tetap berjalan di memori
  }
}

export function clearExam(name: string): void {
  try {
    window.localStorage.removeItem(examKey(name, getScope()));
    if (getScope() === GUEST_SCOPE) window.localStorage.removeItem(legacyExamKey(name));
  } catch {
    // abaikan
  }
}

/** Sesi tersimpan untuk satu halaman. `undefined` selama belum dibaca dari localStorage. */
export function useStoredExam<M>(name: string) {
  const [data, setData] = useState<StoredExam<M> | null | undefined>(undefined);
  const scope = useScope();
  useEffect(() => {
    // localStorage hanya ada di browser, jadi dibaca setelah komponen terpasang (dan saat mode berganti)
    setData(loadExam<M>(name));
  }, [name, scope]);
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

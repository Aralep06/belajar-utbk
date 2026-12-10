"use client";

import { useEffect, useState } from "react";
import type { Question, Stimulus, Tryout } from "@/lib/schema";

export interface ClientBundle {
  questions: Question[];
  stimuli: Record<string, Stimulus>;
}

const cache = new Map<string, Promise<unknown>>();

function getJson<T>(url: string): Promise<T> {
  if (!cache.has(url)) {
    const p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Gagal memuat ${url} (${r.status})`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url) as Promise<T>;
}

export const fetchSubtestBundle = (subtest: string) => getJson<ClientBundle>(`/data/soal/${subtest}`);
export interface RealBankBundle extends ClientBundle {
  bank: { id: string; subtest: string; source: string; title: string; sets: { id: string; title: string; questionIds: string[] }[] };
}
export const fetchRealBank = (bank: string) => getJson<RealBankBundle>(`/data/asli/${bank}`);
export const fetchTryout = (paket: string) =>
  getJson<{ tryout: Tryout; stimuli: Record<string, Stimulus> }>(`/data/tryout/${paket}`);

/** Gabungan soal beberapa subtes; null selama memuat. */
export async function fetchBundles(subtests: string[]): Promise<ClientBundle> {
  const all = await Promise.all([...new Set(subtests)].map(fetchSubtestBundle));
  return {
    questions: all.flatMap((b) => b.questions),
    stimuli: Object.assign({}, ...all.map((b) => b.stimuli)),
  };
}

export type Loadable<T> = { status: "loading" } | { status: "error"; error: string } | { status: "ready"; data: T };

/** Muat data sekali; `key` menentukan kapan dimuat ulang. */
export function useLoad<T>(key: string | null, load: () => Promise<T>): Loadable<T> {
  const [state, setState] = useState<{ key: string | null; value: Loadable<T> }>({ key: null, value: { status: "loading" } });
  useEffect(() => {
    if (key === null) return;
    let alive = true;
    load().then(
      (data) => alive && setState({ key, value: { status: "ready", data } }),
      (e: unknown) => alive && setState({ key, value: { status: "error", error: e instanceof Error ? e.message : String(e) } }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state.value : { status: "loading" };
}

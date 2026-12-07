"use client";

import { useSyncExternalStore } from "react";
import { defaultProgress, normalizeStored, type Progress } from "@/lib/progress/model";

import { STORAGE_KEY } from "@/lib/progress/keys";

const SERVER_SNAPSHOT = defaultProgress();
let cache: Progress | null = null;
const listeners = new Set<() => void>();

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? normalizeStored(JSON.parse(raw)) : defaultProgress();
  } catch {
    // localStorage bisa diblokir (mode privat, kuota penuh) atau isinya rusak.
    return defaultProgress();
  }
}

export function getProgress(): Progress {
  if (cache === null) cache = read();
  return cache;
}

/** Simpan progres. Mengembalikan false kalau penyimpanan gagal; progres tetap ada di memori. */
export function setProgress(next: Progress | ((p: Progress) => Progress)): boolean {
  cache = typeof next === "function" ? next(getProgress()) : next;
  let ok = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    ok = false;
  }
  listeners.forEach((l) => l());
  return ok;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progres pengguna. Saat render di server (dan render pertama di klien) bernilai bawaan. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, () => SERVER_SNAPSHOT);
}

/** true setelah komponen terpasang di browser, untuk menghindari tampilan progres bawaan yang menipu. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

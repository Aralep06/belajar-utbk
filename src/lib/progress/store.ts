"use client";

import { useSyncExternalStore } from "react";
import { defaultProgress, normalizeStored, type Progress } from "@/lib/progress/model";
import {
  GUEST_SCOPE,
  LEGACY_STORAGE_KEY,
  SCOPE_KEY,
  examPrefix,
  isScope,
  progressKey,
  type Scope,
} from "@/lib/progress/keys";

const SERVER_SNAPSHOT = defaultProgress();
let cache: Progress | null = null;
let scope: Scope | null = null;
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Pindahkan data lama (`belajar-utbk:v1`) ke kunci tamu tanpa kehilangan data. */
function migrateLegacy(ls: Storage) {
  try {
    const legacy = ls.getItem(LEGACY_STORAGE_KEY);
    if (legacy === null) return;
    const guestKey = progressKey(GUEST_SCOPE);
    if (ls.getItem(guestKey) === null) {
      ls.setItem(guestKey, JSON.stringify(normalizeStored(JSON.parse(legacy))));
    }
    // Hapus data lama hanya setelah salinannya benar-benar tersimpan.
    if (ls.getItem(guestKey) !== null) ls.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // JSON rusak atau kuota penuh: biarkan data lama tetap ada.
  }
}

/** Mode penyimpanan yang aktif ("guest" atau "user:<id>"). */
export function getScope(): Scope {
  if (scope === null) {
    const ls = storage();
    if (ls) migrateLegacy(ls);
    let stored: string | null = null;
    try {
      stored = ls?.getItem(SCOPE_KEY) ?? null;
    } catch {
      stored = null;
    }
    scope = isScope(stored) ? stored : GUEST_SCOPE;
  }
  return scope;
}

function readScope(s: Scope): Progress {
  try {
    const raw = window.localStorage.getItem(progressKey(s));
    return raw ? normalizeStored(JSON.parse(raw)) : defaultProgress();
  } catch {
    // localStorage bisa diblokir (mode privat, kuota penuh) atau isinya rusak.
    return defaultProgress();
  }
}

/** Baca progres mode tertentu tanpa mengganti mode aktif. */
export function readProgressOf(s: Scope): Progress {
  return s === getScope() ? getProgress() : readScope(s);
}

/** Tulis progres mode tertentu. Mengembalikan false kalau penyimpanan gagal. */
export function writeProgressOf(s: Scope, p: Progress): boolean {
  if (s === getScope()) return setProgress(p);
  try {
    window.localStorage.setItem(progressKey(s), JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

/** Hapus progres dan sesi ujian satu mode dari perangkat ini. */
export function clearScopeData(s: Scope) {
  const ls = storage();
  if (!ls) return;
  try {
    ls.removeItem(progressKey(s));
    const prefix = examPrefix(s);
    const examKeys: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && (k.startsWith(prefix) || (s === GUEST_SCOPE && /^belajar-utbk:sesi:[^:]+$/.test(k)))) examKeys.push(k);
    }
    examKeys.forEach((k) => ls.removeItem(k));
  } catch {
    // abaikan
  }
  if (s === getScope()) {
    cache = defaultProgress();
    listeners.forEach((l) => l());
  }
}

/** Ganti mode aktif (mis. setelah masuk atau keluar) dan muat ulang progres mode itu. */
export function setScope(next: Scope) {
  if (next === getScope()) return;
  scope = next;
  try {
    window.localStorage.setItem(SCOPE_KEY, next);
  } catch {
    // tetap berganti di memori
  }
  cache = readScope(next);
  listeners.forEach((l) => l());
}

export function getProgress(): Progress {
  if (cache === null) cache = readScope(getScope());
  return cache;
}

/** Simpan progres mode aktif. Mengembalikan false kalau penyimpanan gagal; progres tetap ada di memori. */
export function setProgress(next: Progress | ((p: Progress) => Progress)): boolean {
  cache = typeof next === "function" ? next(getProgress()) : next;
  let ok = true;
  try {
    window.localStorage.setItem(progressKey(getScope()), JSON.stringify(cache));
  } catch {
    ok = false;
  }
  listeners.forEach((l) => l());
  return ok;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SCOPE_KEY) {
      // Tab lain masuk atau keluar: ikuti mode yang baru.
      scope = isScope(e.newValue) ? e.newValue : GUEST_SCOPE;
      cache = readScope(scope);
      listener();
    } else if (e.key === progressKey(getScope())) {
      cache = readScope(getScope());
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Dengarkan perubahan progres mode aktif di tab ini (dipakai mesin sinkronisasi).
 * Tidak dipanggil untuk perubahan dari tab lain; tab itu menyinkronkan sendiri.
 */
export function subscribeProgress(listener: () => void): () => void {
  const wrapped = () => listener();
  listeners.add(wrapped);
  return () => listeners.delete(wrapped);
}

/** Progres mode aktif. Saat render di server (dan render pertama di klien) bernilai bawaan. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, () => SERVER_SNAPSHOT);
}

/** Mode aktif; "guest" saat render di server. */
export function useScope(): Scope {
  return useSyncExternalStore(subscribe, getScope, () => GUEST_SCOPE);
}

/** true setelah komponen terpasang di browser, untuk menghindari tampilan progres bawaan yang menipu. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

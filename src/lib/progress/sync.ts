"use client";

/**
 * Mesin sinkronisasi progres akun (klien). Local-first: progres selalu ditulis ke localStorage dulu,
 * lalu dikirim ke server dengan jeda (debounce). Server ditarik saat masuk (sekali per tab) dan saat tab
 * kembali aktif setelah lama ditinggal. Logika selisih/gabung ada di sync-model.ts (fungsi murni).
 */
import { useSyncExternalStore } from "react";
import { userScope } from "./keys";
import { getProgress, getScope, setProgress, subscribeProgress } from "./store";
import {
  afterPush,
  applyServer,
  computePush,
  emptySyncState,
  serverSnapshotSchema,
  type SyncState,
} from "./sync-model";

const ENDPOINT = "/api/progres";
const DEBOUNCE_MS = 3000;
const REPULL_MS = 5 * 60 * 1000;
const MAX_ROUNDS = 50;

export type SyncStatus =
  | { kind: "idle" }
  | { kind: "syncing" }
  | { kind: "synced"; at: number }
  | { kind: "offline" }
  | { kind: "error" };

const stateKey = (uid: string) => `belajar-utbk:sinkron:${uid}`;
const pulledKey = (uid: string) => `belajar-utbk:sinkron-tarik:${uid}`;

let activeUser: string | null = null;
const IDLE: SyncStatus = { kind: "idle" };
let status: SyncStatus = IDLE;
let timer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;
let unsubscribe: (() => void) | null = null;
let lastPull = 0;
const statusListeners = new Set<() => void>();

function setStatus(next: SyncStatus) {
  status = next;
  statusListeners.forEach((l) => l());
}

function loadState(uid: string): SyncState {
  try {
    const raw = window.localStorage.getItem(stateKey(uid));
    return raw ? { ...emptySyncState(), ...JSON.parse(raw) } : emptySyncState();
  } catch {
    return emptySyncState();
  }
}

function saveState(uid: string, s: SyncState) {
  try {
    window.localStorage.setItem(stateKey(uid), JSON.stringify(s));
  } catch {
    // kuota penuh: perubahan akan dikirim ulang (server mengabaikan duplikat)
  }
}

/** Hapus catatan sinkronisasi akun dari perangkat (dipakai saat keluar). */
export function clearSyncState(uid: string) {
  try {
    window.localStorage.removeItem(stateKey(uid));
    window.sessionStorage.removeItem(pulledKey(uid));
  } catch {
    // abaikan
  }
}

/** Progres sedang memakai kunci akun ini? (bisa berubah kalau pengguna keluar di tengah sinkronisasi) */
const stillActive = (uid: string) => activeUser === uid && getScope() === userScope(uid);

async function pull(uid: string) {
  const res = await fetch(ENDPOINT, { credentials: "same-origin", cache: "no-store" });
  if (!res.ok) throw new Error(String(res.status));
  const snapshot = serverSnapshotSchema.parse(await res.json());
  if (!stillActive(uid)) return;
  const { progress, state } = applyServer(getProgress(), snapshot, loadState(uid));
  setProgress(progress);
  saveState(uid, state);
  lastPull = Date.now();
  try {
    window.sessionStorage.setItem(pulledKey(uid), String(lastPull));
  } catch {
    // abaikan
  }
}

async function push(uid: string, keepalive = false) {
  for (let round = 0; round < MAX_ROUNDS; round++) {
    if (!stillActive(uid)) return;
    const state = loadState(uid);
    const payload = computePush(getProgress(), state, new Date());
    if (!payload) return;
    const res = await fetch(ENDPOINT, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive,
    });
    if (!res.ok) throw new Error(String(res.status));
    saveState(uid, afterPush(state, payload));
  }
}

function run(uid: string, opts: { pull?: boolean; keepalive?: boolean } = {}): Promise<void> {
  // Satu proses sinkronisasi pada satu waktu; permintaan berikutnya menunggu yang sedang jalan.
  const previous = running ?? Promise.resolve();
  const job = previous
    .catch(() => {})
    .then(async () => {
      if (!stillActive(uid)) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setStatus({ kind: "offline" });
        return;
      }
      setStatus({ kind: "syncing" });
      try {
        if (opts.pull) await pull(uid);
        await push(uid, opts.keepalive);
        if (stillActive(uid)) setStatus({ kind: "synced", at: Date.now() });
      } catch {
        setStatus(navigator.onLine === false ? { kind: "offline" } : { kind: "error" });
      }
    });
  running = job;
  void job.finally(() => {
    if (running === job) running = null;
  });
  return job;
}

function schedule() {
  if (!activeUser) return;
  if (timer) clearTimeout(timer);
  const uid = activeUser;
  timer = setTimeout(() => {
    timer = null;
    void run(uid);
  }, DEBOUNCE_MS);
}

function onOnline() {
  if (activeUser) void run(activeUser);
}

function onVisibility() {
  if (!activeUser) return;
  if (document.visibilityState === "hidden") {
    // Tab ditutup/disembunyikan: kirim yang tertunda sekarang (keepalive supaya tetap terkirim).
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    void run(activeUser, { keepalive: true });
  } else if (Date.now() - lastPull > REPULL_MS) {
    void run(activeUser, { pull: true });
  }
}

/** Mulai sinkronisasi untuk akun yang sedang masuk (dipanggil AuthSync setelah mode akun aktif). */
export function startSync(uid: string) {
  if (activeUser === uid) return;
  stopSync();
  activeUser = uid;
  let pulledThisTab = false;
  try {
    pulledThisTab = window.sessionStorage.getItem(pulledKey(uid)) !== null;
    lastPull = Number(window.sessionStorage.getItem(pulledKey(uid)) ?? 0);
  } catch {
    pulledThisTab = false;
  }
  unsubscribe = subscribeProgress(schedule);
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onVisibility);
  void run(uid, { pull: !pulledThisTab || Date.now() - lastPull > REPULL_MS });
}

export function stopSync() {
  if (timer) clearTimeout(timer);
  timer = null;
  unsubscribe?.();
  unsubscribe = null;
  if (typeof window !== "undefined") {
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onVisibility);
  }
  activeUser = null;
  setStatus(IDLE);
}

/** Kirim semua perubahan tertunda sekarang (dipakai sebelum keluar). Berhenti menunggu setelah `timeoutMs`. */
export async function flushSync(timeoutMs = 5000): Promise<boolean> {
  const uid = activeUser;
  if (!uid) return true;
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const done = run(uid).then(() => status.kind === "synced");
  const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), timeoutMs));
  return Promise.race([done, timeout]);
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      statusListeners.add(l);
      return () => statusListeners.delete(l);
    },
    () => status,
    () => IDLE,
  );
}

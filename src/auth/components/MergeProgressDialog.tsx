"use client";

import { mergeProgress, progressSummary, type Progress } from "@/lib/progress/model";
import { GUEST_SCOPE, type Scope } from "@/lib/progress/keys";
import { clearScopeData, readProgressOf, writeProgressOf } from "@/lib/progress/store";
import { ModalDialog } from "./ModalDialog";

/** Kunci penanda "pengguna sudah menolak menggabungkan progres tamu ini" (per akun, berisi sidik data tamu). */
export const mergeDeclinedKey = (userId: string) => `belajar-utbk:gabung-ditolak:${userId}`;

export function guestFingerprint(p: Progress): string {
  return JSON.stringify(progressSummary(p));
}

/**
 * Dialog setelah masuk ketika perangkat ini masih punya progres tamu.
 * Gabungkan: progres tamu digabung ke progres akun (tanpa duplikat) lalu salinan tamunya dihapus.
 * Jangan: progres tamu dibiarkan di perangkat dan tidak ditanyakan lagi selama isinya tidak berubah.
 */
export function MergeProgressDialog({
  open,
  userId,
  userScope,
  guest,
  onDone,
}: {
  open: boolean;
  userId: string;
  userScope: Scope;
  guest: Progress;
  onDone: () => void;
}) {
  const s = progressSummary(guest);
  const parts = [
    s.attempts && `${s.attempts} jawaban soal`,
    s.tryouts && `${s.tryouts} hasil tryout`,
    s.bookmarks && `${s.bookmarks} bookmark`,
    s.topicsRead && `${s.topicsRead} materi dibaca`,
  ].filter(Boolean);

  function merge() {
    const merged = mergeProgress(readProgressOf(userScope), guest);
    if (writeProgressOf(userScope, merged)) clearScopeData(GUEST_SCOPE);
    onDone();
  }

  function decline() {
    try {
      window.localStorage.setItem(mergeDeclinedKey(userId), guestFingerprint(guest));
    } catch {
      // abaikan
    }
    onDone();
  }

  return (
    <ModalDialog open={open} title="Gabungkan progres dari perangkat ini ke akunmu?" onCancel={decline}>
      <p>
        Perangkat ini menyimpan progres dari mode tamu{parts.length ? `: ${parts.join(", ")}` : ""}. Kalau digabung,
        progres itu masuk ke akunmu tanpa ada yang tercatat dua kali.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <button type="button" onClick={merge} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
          Gabungkan
        </button>
        <button type="button" onClick={decline} className="rounded-lg border-2 border-line px-4 py-2 font-semibold">
          Jangan
        </button>
      </div>
    </ModalDialog>
  );
}

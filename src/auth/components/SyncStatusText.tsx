"use client";

import { useSyncStatus } from "@/lib/progress/sync";

const time = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

/** Status sinkronisasi progres akun dalam satu kalimat. */
export function SyncStatusText() {
  const s = useSyncStatus();
  const text =
    s.kind === "syncing"
      ? "Menyinkronkan progres…"
      : s.kind === "synced"
        ? `Progres tersimpan di akun (terakhir ${time.format(s.at)}).`
        : s.kind === "offline"
          ? "Sedang offline. Progres disimpan di perangkat dan dikirim saat online."
          : s.kind === "error"
            ? "Sinkronisasi gagal. Progres tetap aman di perangkat dan akan dicoba lagi."
            : "Progres disimpan di perangkat dan disinkronkan ke akun.";
  return (
    <p role="status" aria-live="polite" className={`text-sm ${s.kind === "error" ? "text-bad" : "text-muted"}`}>
      {text}
    </p>
  );
}

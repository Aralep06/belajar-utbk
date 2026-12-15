"use client";

import { useState } from "react";
import { leaveGuestMode } from "../guest-actions";
import { GUEST_SCOPE } from "@/lib/progress/keys";
import { clearScopeData } from "@/lib/progress/store";
import { ModalDialog } from "./ModalDialog";

/** Keluar dari mode tamu: tanya simpan/hapus data perangkat, hapus cookie tamu, lalu ke /masuk. */
export function LeaveGuestButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function leave(deleteData: boolean) {
    setPending(true);
    setFailed(false);
    try {
      await leaveGuestMode();
      if (deleteData) clearScopeData(GUEST_SCOPE);
      window.location.assign("/masuk");
    } catch {
      setPending(false);
      setFailed(true);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Keluar dari mode tamu
      </button>
      <ModalDialog open={open} title="Keluar dari mode tamu?" onCancel={() => setOpen(false)}>
        <p>Progres mode tamu tersimpan di perangkat ini. Mau disimpan atau dihapus?</p>
        <p className="text-sm text-muted">
          Kalau disimpan, progres bisa dipakai lagi saat kembali ke mode tamu atau digabung ke akun nanti.
        </p>
        {failed && (
          <p role="alert" className="text-sm text-bad">
            Gagal keluar dari mode tamu. Coba lagi.
          </p>
        )}
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            disabled={pending}
            onClick={() => leave(false)}
            className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink disabled:opacity-60"
          >
            Simpan data
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => leave(true)}
            className="rounded-lg border-2 border-bad px-4 py-2 font-semibold text-bad disabled:opacity-60"
          >
            Hapus data
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setOpen(false)}
            className="rounded-lg px-4 py-2 font-semibold sm:mr-auto"
          >
            Batal
          </button>
        </div>
      </ModalDialog>
    </>
  );
}

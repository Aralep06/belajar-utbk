"use client";

import { useState } from "react";
import { enterGuestMode } from "../guest-actions";
import { GUEST_SCOPE } from "@/lib/progress/keys";
import { setScope } from "@/lib/progress/store";
import { secondaryButton } from "./styles";

/** "Lanjut sebagai tamu": belajar tanpa akun, progres hanya di perangkat ini. */
export function GuestButton({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onClick() {
    setPending(true);
    setFailed(false);
    try {
      await enterGuestMode();
      setScope(GUEST_SCOPE);
      window.location.assign(next);
    } catch {
      setPending(false);
      setFailed(true);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={onClick} disabled={pending} className={secondaryButton}>
        {pending ? "Membuka…" : "Lanjut sebagai tamu"}
      </button>
      <p className="text-center text-sm text-muted">Tanpa akun. Progres hanya tersimpan di perangkat ini.</p>
      {failed && (
        <p role="alert" className="text-sm text-bad">
          Gagal masuk mode tamu. Periksa koneksi lalu coba lagi.
        </p>
      )}
    </div>
  );
}

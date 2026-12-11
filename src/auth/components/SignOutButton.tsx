"use client";

import { useState } from "react";
import { authClient } from "../client";

/**
 * Keluar: Better Auth menghapus sesi di database dan cookie-nya, lalu pindah ke /masuk.
 * (Fase E menambahkan: kirim perubahan progres yang tertunda dan hapus data akun dari perangkat.)
 */
export function SignOutButton({ className }: { className?: string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onClick() {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.signOut();
    if (error) {
      setPending(false);
      setFailed(true);
      return;
    }
    window.location.replace("/masuk");
  }

  return (
    <>
      <button type="button" onClick={onClick} disabled={pending} className={className}>
        {pending ? "Keluar…" : "Keluar"}
      </button>
      {failed && (
        <span role="alert" className="text-sm text-bad">
          Gagal keluar. Coba lagi.
        </span>
      )}
    </>
  );
}

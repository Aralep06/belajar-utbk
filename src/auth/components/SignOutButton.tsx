"use client";

import { useState } from "react";
import { authClient } from "../client";
import { GUEST_SCOPE } from "@/lib/progress/keys";
import { clearScopeData, getScope, setScope } from "@/lib/progress/store";

/**
 * Keluar: Better Auth menghapus sesi di database dan cookie-nya, data progres akun di perangkat ini dihapus,
 * lalu pindah ke /masuk. (Fase E menambahkan: kirim perubahan progres yang tertunda sebelum keluar.)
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
    const scope = getScope();
    if (scope !== GUEST_SCOPE) clearScopeData(scope);
    setScope(GUEST_SCOPE);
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

"use client";

import { useState } from "react";
import { authClient } from "../client";
import { GUEST_SCOPE } from "@/lib/progress/keys";
import { clearScopeData, getScope, setScope } from "@/lib/progress/store";
import { clearSyncState, flushSync, stopSync } from "@/lib/progress/sync";
import { ModalDialog } from "./ModalDialog";

/**
 * Keluar: perubahan progres yang tertunda dikirim dulu ke server; Better Auth menghapus sesi di database dan
 * cookie-nya; data progres akun di perangkat ini dihapus; lalu pindah ke /masuk. Kalau pengiriman gagal
 * (mis. offline), pengguna diberi tahu dulu karena progres yang belum terkirim akan hilang dari perangkat.
 */
export function SignOutButton({ className }: { className?: string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [unsynced, setUnsynced] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.signOut();
    if (error) {
      setPending(false);
      setFailed(true);
      return;
    }
    stopSync();
    const scope = getScope();
    if (scope !== GUEST_SCOPE) {
      clearScopeData(scope);
      clearSyncState(scope.slice("user:".length));
    }
    setScope(GUEST_SCOPE);
    window.location.replace("/masuk");
  }

  async function onClick() {
    setPending(true);
    setFailed(false);
    // Kirim yang tertunda selagi sesi masih ada (paling lama 5 detik).
    if (await flushSync()) return signOut();
    setPending(false);
    setUnsynced(true);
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
      <ModalDialog open={unsynced} title="Progres belum tersimpan di akun" onCancel={() => setUnsynced(false)}>
        <p>
          Sebagian progres di perangkat ini belum terkirim ke server, mungkin karena koneksi terputus. Kalau keluar
          sekarang, progres itu akan hilang.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            onClick={() => setUnsynced(false)}
            className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink"
          >
            Tetap masuk dan coba lagi nanti
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setUnsynced(false);
              void signOut();
            }}
            className="rounded-lg border-2 border-bad px-4 py-2 font-semibold text-bad disabled:opacity-60"
          >
            Tetap keluar
          </button>
        </div>
      </ModalDialog>
    </>
  );
}

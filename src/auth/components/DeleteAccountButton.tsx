"use client";

import { useState } from "react";
import { authClient } from "../client";
import { FormAlert } from "./FormAlert";
import { FormField } from "./FormField";
import { ModalDialog } from "./ModalDialog";
import { GUEST_SCOPE } from "@/lib/progress/keys";
import { clearScopeData, getScope, setScope } from "@/lib/progress/store";
import { clearSyncState, stopSync } from "@/lib/progress/sync";

const dangerButton = "rounded-lg border-2 border-bad px-4 py-2 font-semibold text-bad disabled:opacity-60";

function deleteErrorMessage(error: { code?: string; status?: number }): string {
  switch (error.code) {
    case "INVALID_PASSWORD":
      return "Password salah.";
    case "SESSION_EXPIRED":
    case "SESSION_NOT_FRESH":
      return "Demi keamanan, keluar lalu masuk lagi sebelum menghapus akun.";
    default:
      if (error.status === 0 || error.status === undefined) return "Tidak bisa terhubung ke server. Periksa koneksi internetmu.";
      return "Gagal menghapus akun. Coba lagi.";
  }
}

/**
 * Hapus akun permanen: Better Auth menghapus user beserta sesi dan tautan Google; tabel progres ikut terhapus
 * (cascade). Akun berpassword wajib memasukkan password; akun Google saja memakai syarat sesi segar.
 * Setelah berhasil, data akun di perangkat ini ikut dihapus lalu pindah ke /masuk.
 */
export function DeleteAccountButton({ userId, hasPassword }: { userId: string; hasPassword: boolean }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [alert, setAlert] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | undefined>();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (hasPassword && !password) {
      setPasswordError("Password wajib diisi.");
      return;
    }
    setPasswordError(undefined);
    setAlert(null);
    setPending(true);
    const { error } = await authClient.deleteUser(hasPassword ? { password } : {});
    if (error) {
      setPending(false);
      setAlert(deleteErrorMessage(error));
      return;
    }
    stopSync();
    const scope = getScope();
    if (scope !== GUEST_SCOPE) clearScopeData(scope);
    clearSyncState(userId);
    setScope(GUEST_SCOPE);
    window.location.replace("/masuk?akun=dihapus");
  }

  function close() {
    if (pending) return;
    setOpen(false);
    setAlert(null);
    setPasswordError(undefined);
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={dangerButton}>
        Hapus akun
      </button>
      <ModalDialog open={open} title="Hapus akun secara permanen?" onCancel={close}>
        <p>
          Akun, tautan Google, dan seluruh progres yang tersimpan di server akan dihapus dan tidak bisa dikembalikan.
          Kalau ingin menyimpan progres, ekspor dulu dari Pengaturan.
        </p>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <FormAlert message={alert} />
          {hasPassword && (
            <FormField
              label="Password akun"
              name="password"
              type="password"
              autoComplete="current-password"
              error={passwordError}
              maxLength={128}
            />
          )}
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg border-2 border-bad bg-bad-soft px-4 py-2 font-semibold text-bad disabled:opacity-60"
            >
              {pending ? "Menghapus…" : "Hapus akun permanen"}
            </button>
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="rounded-lg border-2 border-line px-4 py-2 font-semibold"
            >
              Batal
            </button>
          </div>
        </form>
      </ModalDialog>
    </>
  );
}

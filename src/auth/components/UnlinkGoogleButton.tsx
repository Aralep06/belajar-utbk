"use client";

import { useState } from "react";
import { authClient } from "../client";

/** Melepas tautan Google. Hanya ditampilkan kalau akun masih punya cara masuk lain. */
export function UnlinkGoogleButton({ accountId }: { accountId: string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  async function onClick() {
    setPending(true);
    setFailed(null);
    const { error } = await authClient.unlinkAccount({ accountId });
    if (error) {
      setPending(false);
      // Better Auth meminta sesi yang masih baru untuk tindakan sensitif.
      setFailed(
        error.code === "SESSION_NOT_FRESH"
          ? "Demi keamanan, keluar lalu masuk lagi sebelum melepas tautan Google."
          : "Gagal melepas tautan. Coba lagi.",
      );
      return;
    }
    window.location.replace("/akun");
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="rounded-lg border-2 border-line px-4 py-2 font-semibold hover:border-bad disabled:opacity-60"
      >
        {pending ? "Melepas…" : "Lepas tautan Google"}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-bad">
          {failed}
        </p>
      )}
    </>
  );
}

"use client";

import { useState } from "react";
import { authClient } from "../client";
import { OAUTH_GENERIC } from "../oauth-errors";

/** Menautkan Google ke akun yang sedang masuk (dipakai di halaman Akun). */
export function LinkGoogleButton() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function onClick() {
    setPending(true);
    setFailed(false);
    const { error } = await authClient.linkSocial({
      provider: "google",
      callbackURL: "/akun?tertaut=google",
      errorCallbackURL: "/akun",
    });
    if (error) {
      setPending(false);
      setFailed(true);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink disabled:opacity-60"
      >
        {pending ? "Membuka Google…" : "Tautkan Google"}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-bad">
          {OAUTH_GENERIC}
        </p>
      )}
    </>
  );
}

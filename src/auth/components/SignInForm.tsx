"use client";

import { useState } from "react";
import { authClient } from "../client";
import { authErrorMessage } from "../errors";
import { fieldErrors, signInSchema } from "../schemas";
import { FormAlert } from "./FormAlert";
import { FormField } from "./FormField";
import { primaryButton } from "./styles";

export function SignInForm({ next }: { next: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = signInSchema.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setAlert(null);
      return;
    }
    setErrors({});
    setAlert(null);
    setPending(true);
    let retryAfter: number | undefined;
    const { error } = await authClient.signIn.email(
      { ...parsed.data, rememberMe: true },
      {
        onError: (ctx) => {
          const h = ctx.response?.headers.get("X-Retry-After");
          retryAfter = h ? Number(h) : undefined;
        },
      },
    );
    if (error) {
      setPending(false);
      setAlert(authErrorMessage(error, retryAfter));
      return;
    }
    // Muat ulang penuh supaya semua bagian halaman membaca sesi baru.
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormAlert message={alert} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={errors.email} maxLength={254} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={errors.password}
        maxLength={128}
      />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Memproses…" : "Masuk"}
      </button>
    </form>
  );
}

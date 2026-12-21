"use client";

import { useState } from "react";
import { authClient } from "../client";
import { authErrorMessage } from "../errors";
import { PASSWORD_MIN, fieldErrors, signUpSchema } from "../schemas";
import { FormAlert } from "./FormAlert";
import { FormField } from "./FormField";
import { primaryButton } from "./styles";

export function SignUpForm({ next, beforeSubmit }: { next: string; beforeSubmit?: () => boolean }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = signUpSchema.safeParse({
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      confirmPassword: form.get("confirmPassword"),
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setAlert(null);
      return;
    }
    setErrors({});
    setAlert(null);
    if (beforeSubmit && !beforeSubmit()) return;
    setPending(true);
    const { name, email, password } = parsed.data;
    let retryAfter: number | undefined;
    const { error } = await authClient.signUp.email(
      { name, email, password },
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
    // Setelah daftar, pengguna langsung masuk (autoSignIn).
    window.location.assign(next);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormAlert message={alert} />
      <FormField label="Nama" name="name" autoComplete="name" error={errors.name} maxLength={80} />
      <FormField label="Email" name="email" type="email" autoComplete="email" error={errors.email} maxLength={254} />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        hint={`Minimal ${PASSWORD_MIN} karakter.`}
        error={errors.password}
        maxLength={128}
      />
      <FormField
        label="Konfirmasi password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword}
        maxLength={128}
      />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Memproses…" : "Daftar"}
      </button>
    </form>
  );
}

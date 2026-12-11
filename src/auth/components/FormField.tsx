"use client";

import { useId, useState } from "react";
import { errorText, fieldClass, labelClass } from "./styles";

type Props = {
  label: string;
  name: string;
  type?: "text" | "email" | "password";
  autoComplete: string;
  error?: string;
  hint?: string;
  defaultValue?: string;
  maxLength?: number;
};

/** Input berlabel dengan pesan galat yang terhubung lewat aria-describedby. */
export function FormField({ label, name, type = "text", autoComplete, error, hint, defaultValue, maxLength }: Props) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && show ? "text" : type}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          maxLength={maxLength}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${fieldClass} ${isPassword ? "pr-20" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-pressed={show}
            className="absolute inset-y-0 right-2 my-auto h-8 rounded px-2 text-sm font-semibold text-brand"
          >
            {show ? "Sembunyikan" : "Lihat"}
            <span className="sr-only"> password</span>
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className={errorText}>
          {error}
        </p>
      )}
    </div>
  );
}

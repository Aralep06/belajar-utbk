"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { GoogleButton } from "./GoogleButton";
import { OrDivider } from "./OrDivider";
import { SignUpForm } from "./SignUpForm";
import { errorText } from "./styles";

const CONSENT_REQUIRED = "Centang persetujuan di atas dulu sebelum membuat akun.";

/**
 * Pilihan daftar (Google dan email) dengan satu persetujuan bersama: Ketentuan Layanan, Kebijakan Privasi, dan
 * usia/izin orang tua. Kotak tidak dicentang otomatis. Mode tamu di luar komponen ini karena tidak mengirim data.
 */
export function SignUpChoices({ next, googleEnabled }: { next: string; googleEnabled: boolean }) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [agreed, setAgreed] = useState(false);
  const [missing, setMissing] = useState(false);

  /** Dipanggil sebelum mendaftar; false (dan fokus ke kotak) kalau belum setuju. */
  function requireConsent(): boolean {
    if (agreed) return true;
    setMissing(true);
    ref.current?.focus();
    return false;
  }

  return (
    <>
      <div className="space-y-1">
        <div className="flex items-start gap-3">
          <input
            ref={ref}
            id={id}
            type="checkbox"
            checked={agreed}
            onChange={(e) => {
              setAgreed(e.target.checked);
              if (e.target.checked) setMissing(false);
            }}
            aria-invalid={missing ? true : undefined}
            aria-describedby={missing ? `${id}-err` : undefined}
            className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
          />
          <label htmlFor={id} className="text-sm">
            Saya menyetujui{" "}
            <Link href="/ketentuan" target="_blank" className="font-semibold underline underline-offset-4">
              Ketentuan Layanan
              <span className="sr-only"> (tab baru)</span>
            </Link>{" "}
            dan{" "}
            <Link href="/privasi" target="_blank" className="font-semibold underline underline-offset-4">
              Kebijakan Privasi
              <span className="sr-only"> (tab baru)</span>
            </Link>
            , serta berusia 18 tahun ke atas atau sudah mendapat izin orang tua/wali.
          </label>
        </div>
        {missing && (
          <p id={`${id}-err`} role="alert" className={errorText}>
            {CONSENT_REQUIRED}
          </p>
        )}
      </div>
      {googleEnabled && (
        <>
          <GoogleButton next={next} errorPage="/daftar" label="Daftar dengan Google" beforeStart={requireConsent} />
          <OrDivider />
        </>
      )}
      <SignUpForm next={next} beforeSubmit={requireConsent} />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "../client";
import { signInHref } from "../redirect";
import { SignOutButton } from "./SignOutButton";

/** Menu akun di header. Halaman tetap statis; status sesi dibaca di klien. */
export function UserMenu() {
  const { data, isPending } = authClient.useSession();
  const pathname = usePathname();

  if (isPending) return <span aria-hidden className="inline-block h-8 w-16 rounded-lg bg-surface-2" />;

  if (!data) {
    return (
      <Link href={signInHref(pathname)} className="rounded-lg border-2 border-brand px-3 py-1 text-sm font-semibold text-brand">
        Masuk
      </Link>
    );
  }

  const name = data.user.name || data.user.email;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <details className="relative">
      <summary
        className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-1 py-1 text-sm font-semibold"
        aria-label={`Akun: ${name}`}
      >
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-soft text-brand">
          {initial}
        </span>
        <span className="hidden max-w-32 truncate lg:inline">{name}</span>
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-60 space-y-1 rounded-xl border border-line bg-surface p-2 text-sm shadow-lg">
        <p className="truncate px-2 pt-1 font-semibold">{data.user.name}</p>
        <p className="truncate px-2 pb-2 text-muted">{data.user.email}</p>
        <Link href="/akun" className="block rounded-lg px-2 py-1.5 hover:bg-surface-2">
          Akun
        </Link>
        <SignOutButton className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface-2" />
      </div>
    </details>
  );
}

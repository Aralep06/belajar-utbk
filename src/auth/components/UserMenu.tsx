"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signInHref } from "../redirect";
import { useViewer } from "../use-viewer";
import { LeaveGuestButton } from "./LeaveGuestButton";
import { SignOutButton } from "./SignOutButton";

/** Menu akun di header. Halaman tetap statis; status sesi dibaca di klien. */
export function UserMenu() {
  const viewer = useViewer();
  const pathname = usePathname();

  if (viewer.kind === "loading") return <span aria-hidden className="inline-block h-8 w-16 rounded-lg bg-surface-2" />;

  if (viewer.kind === "guest") {
    const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
    return (
      <details className="relative">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold">
          Tamu
        </summary>
        <div className="absolute right-0 z-40 mt-2 w-60 space-y-1 rounded-xl border border-line bg-surface p-2 text-sm shadow-lg">
          <p className="px-2 pt-1 pb-2 text-muted">Mode tamu: progres hanya di perangkat ini.</p>
          <Link href={`/daftar${next}`} className="block rounded-lg px-2 py-1.5 hover:bg-surface-2">
            Buat akun
          </Link>
          <Link href={`/masuk${next}`} className="block rounded-lg px-2 py-1.5 hover:bg-surface-2">
            Masuk
          </Link>
          <LeaveGuestButton className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface-2" />
        </div>
      </details>
    );
  }

  if (viewer.kind === "none") {
    return (
      <Link href={signInHref(pathname)} className="rounded-lg border-2 border-brand px-3 py-1 text-sm font-semibold text-brand">
        Masuk
      </Link>
    );
  }

  const { user } = viewer;
  const name = user.name || user.email;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <details className="relative">
      <summary
        className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-1 py-1 text-sm font-semibold"
        aria-label={`${name}, menu akun`}
      >
        <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-soft text-brand">
          {initial}
        </span>
        <span className="hidden max-w-32 truncate lg:inline">{name}</span>
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-60 space-y-1 rounded-xl border border-line bg-surface p-2 text-sm shadow-lg">
        <p className="truncate px-2 pt-1 font-semibold">{user.name}</p>
        <p className="truncate px-2 pb-2 text-muted">{user.email}</p>
        <Link href="/akun" className="block rounded-lg px-2 py-1.5 hover:bg-surface-2">
          Akun
        </Link>
        <SignOutButton className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-surface-2" />
      </div>
    </details>
  );
}

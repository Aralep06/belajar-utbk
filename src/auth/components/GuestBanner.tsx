"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useViewer } from "../use-viewer";

/** Banner di bawah header selama mode tamu. */
export function GuestBanner() {
  const viewer = useViewer();
  const pathname = usePathname();
  if (viewer.kind !== "guest") return null;
  const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
  return (
    <div role="region" aria-label="Mode tamu" className="site-chrome no-print border-b border-line bg-accent-soft">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm">
        <p className="flex-1">Kamu sedang dalam mode tamu. Progres hanya tersimpan di perangkat ini.</p>
        <Link href={`/daftar${next}`} className="rounded-lg bg-brand px-3 py-1 font-semibold text-brand-ink">
          Buat akun
        </Link>
      </div>
    </div>
  );
}

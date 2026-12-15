"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useViewer } from "../use-viewer";

/**
 * Kartu untuk fitur khusus akun. Tamu dan pengunjung yang belum masuk melihat ajakan masuk/daftar;
 * pengguna yang sudah masuk melihat `children`.
 */
export function AccountPrompt({ feature, children }: { feature: string; children?: React.ReactNode }) {
  const viewer = useViewer();
  const pathname = usePathname();
  if (viewer.kind === "loading") return <div className="h-24 animate-pulse rounded-2xl bg-surface-2" aria-hidden />;
  if (viewer.kind === "user") return <>{children}</>;
  const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
  return (
    <div className="space-y-3 rounded-2xl border border-line bg-surface p-5">
      <p>
        <strong>{feature}</strong> hanya untuk pengguna yang masuk.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href={`/masuk${next}`} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
          Masuk
        </Link>
        <Link href={`/daftar${next}`} className="rounded-lg border-2 border-line px-4 py-2 font-semibold">
          Buat akun
        </Link>
      </div>
    </div>
  );
}

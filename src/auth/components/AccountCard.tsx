"use client";

import Link from "next/link";
import { useViewer } from "../use-viewer";
import { AccountPrompt } from "./AccountPrompt";
import { SyncStatusText } from "./SyncStatusText";

/** Ringkasan akun di halaman Pengaturan; tamu melihat ajakan masuk. */
export function AccountCard() {
  const viewer = useViewer();
  return (
    <AccountPrompt feature="Menyimpan progres di akun (bisa dipakai di perangkat lain)">
      {viewer.kind === "user" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-5">
          <div className="flex-1 space-y-1">
            <p>
              Masuk sebagai <strong>{viewer.user.name}</strong> ({viewer.user.email}).
            </p>
            <SyncStatusText />
          </div>
          <Link href="/akun" className="rounded-lg border-2 border-line px-4 py-2 font-semibold">
            Kelola akun
          </Link>
        </div>
      )}
    </AccountPrompt>
  );
}

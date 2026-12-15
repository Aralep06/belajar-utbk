"use client";

import { useEffect, useState } from "react";
import { leaveGuestMode } from "../guest-actions";
import { hasGuestCookie } from "../guest";
import { authClient } from "../client";
import { hasProgress, type Progress } from "@/lib/progress/model";
import { GUEST_SCOPE, userScope } from "@/lib/progress/keys";
import { getScope, readProgressOf, setScope } from "@/lib/progress/store";
import { startSync, stopSync } from "@/lib/progress/sync";
import { MergeProgressDialog, guestFingerprint, mergeDeclinedKey } from "./MergeProgressDialog";

/**
 * Menyelaraskan penyimpanan progres dengan sesi:
 * - masuk  → progres memakai kunci akun dan mulai disinkronkan; tawarkan gabung progres tamu; cookie tamu dihapus;
 * - sesi habis/keluar di tab lain → kembali ke kunci tamu (data akun tidak dihapus di sini).
 */
export function AuthSync() {
  const { data, isPending } = authClient.useSession();
  const [merge, setMerge] = useState<{ userId: string; guest: Progress } | null>(null);
  const userId = data?.user.id ?? null;

  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      stopSync();
      if (getScope() !== GUEST_SCOPE) setScope(GUEST_SCOPE);
      return;
    }
    setScope(userScope(userId));
    // Tarik progres akun dari server dan kirim perubahan lokal yang tertunda.
    startSync(userId);
    if (hasGuestCookie(document.cookie)) leaveGuestMode().catch(() => {});
    const guest = readProgressOf(GUEST_SCOPE);
    let declined: string | null = null;
    try {
      declined = window.localStorage.getItem(mergeDeclinedKey(userId));
    } catch {
      declined = null;
    }
    if (hasProgress(guest) && declined !== guestFingerprint(guest)) setMerge({ userId, guest });
  }, [isPending, userId]);

  if (!merge) return null;
  return (
    <MergeProgressDialog
      open
      userId={merge.userId}
      userScope={userScope(merge.userId)}
      guest={merge.guest}
      onDone={() => setMerge(null)}
    />
  );
}

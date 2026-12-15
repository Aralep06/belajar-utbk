"use client";

import { useSyncExternalStore } from "react";
import { authClient } from "./client";
import { hasGuestCookie } from "./guest";

export type ClientViewer =
  | { kind: "loading" }
  | { kind: "user"; user: { id: string; name: string; email: string } }
  | { kind: "guest" }
  | { kind: "none" };

const noop = () => () => {};

/** Cookie mode tamu dibaca sekali per render di klien (berubah hanya lewat navigasi penuh). */
function useGuestCookie(): boolean | null {
  return useSyncExternalStore(
    noop,
    () => hasGuestCookie(document.cookie),
    () => null,
  );
}

/**
 * Siapa yang sedang membuka halaman, dibaca di klien (halaman belajar statis).
 * Hanya untuk tampilan: data akun selalu diperiksa ulang di server.
 */
export function useViewer(): ClientViewer {
  const { data, isPending } = authClient.useSession();
  const guest = useGuestCookie();
  if (isPending || guest === null) return { kind: "loading" };
  if (data) return { kind: "user", user: data.user };
  return guest ? { kind: "guest" } : { kind: "none" };
}

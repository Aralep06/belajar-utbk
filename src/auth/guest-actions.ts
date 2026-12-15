"use server";

import { cookies } from "next/headers";
import { GUEST_COOKIE, GUEST_MAX_AGE, GUEST_VALUE } from "./guest";

/** Masuk mode tamu: pasang cookie penanda selama 1 tahun. */
export async function enterGuestMode() {
  const jar = await cookies();
  jar.set(GUEST_COOKIE, GUEST_VALUE, {
    maxAge: GUEST_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    // Tidak httpOnly: klien perlu membacanya untuk menampilkan banner tamu. Cookie ini bukan pengaman.
    httpOnly: false,
  });
}

/** Keluar dari mode tamu: hapus cookie penanda. */
export async function leaveGuestMode() {
  const jar = await cookies();
  jar.delete(GUEST_COOKIE);
}

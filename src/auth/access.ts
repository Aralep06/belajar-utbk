/**
 * Aturan akses halaman (fungsi murni, dipakai middleware dan dites di tests/auth-access.test.ts).
 * - publik: /masuk, /daftar, /tentang, /privasi, /ketentuan, /informasi (API dan aset sudah dikecualikan oleh matcher middleware)
 * - belajar: pengguna yang masuk atau tamu
 * - akun: hanya pengguna yang masuk (cookie tamu tidak cukup)
 * Ini lapisan pertama saja: halaman dan API akun tetap memeriksa sesi sendiri.
 */
export const PUBLIC_PATHS = ["/masuk", "/daftar", "/tentang", "/privasi", "/ketentuan", "/informasi"] as const;
export const ACCOUNT_PATHS = ["/akun"] as const;

export type AccessLevel = "public" | "learn" | "account";

const under = (pathname: string, list: readonly string[]) =>
  list.some((p) => pathname === p || pathname.startsWith(p + "/"));

export function accessLevel(pathname: string): AccessLevel {
  if (under(pathname, PUBLIC_PATHS)) return "public";
  if (under(pathname, ACCOUNT_PATHS)) return "account";
  return "learn";
}

/** Apakah pengunjung boleh membuka halaman ini. `hasSession` hanya dipanggil kalau memang perlu. */
export async function canAccess(
  pathname: string,
  viewer: { guest: boolean; hasSession: () => Promise<boolean> },
): Promise<boolean> {
  const level = accessLevel(pathname);
  if (level === "public") return true;
  if (level === "learn" && viewer.guest) return true;
  return viewer.hasSession();
}

/**
 * Validasi parameter `?next=` supaya pengalihan setelah masuk hanya ke halaman di web ini
 * (mencegah open redirect seperti `//situs-lain.com` atau `https://…`).
 */
export const DEFAULT_REDIRECT = "/";

/** Halaman yang tidak masuk akal sebagai tujuan setelah masuk. */
const BLOCKED_PREFIXES = ["/masuk", "/daftar", "/api"];

export function safeNext(next: string | string[] | null | undefined, fallback = DEFAULT_REDIRECT): string {
  const value = Array.isArray(next) ? next[0] : next;
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return fallback;
  // Harus path absolut internal: diawali satu "/" dan bukan "//" atau "/\" (dibaca browser sebagai host lain).
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  // Tolak karakter kontrol dan backslash di mana pun (browser bisa mengubahnya menjadi "/").
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  let url: URL;
  try {
    url = new URL(value, "http://internal.invalid");
  } catch {
    return fallback;
  }
  if (url.origin !== "http://internal.invalid") return fallback;
  const path = url.pathname;
  if (BLOCKED_PREFIXES.some((p) => path === p || path.startsWith(p + "/"))) return fallback;
  return path + url.search + url.hash;
}

/** Alamat /masuk dengan `next` berisi path sekarang (kalau aman). */
export function signInHref(next?: string | null): string {
  const target = safeNext(next, "");
  return target && target !== DEFAULT_REDIRECT ? `/masuk?next=${encodeURIComponent(target)}` : "/masuk";
}

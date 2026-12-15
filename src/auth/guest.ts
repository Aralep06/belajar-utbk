/**
 * Mode tamu. Cookie ini hanya menandai pilihan "belajar tanpa akun" supaya halaman belajar tidak
 * mengalihkan ke /masuk. Ini BUKAN pengaman: endpoint data akun selalu memeriksa sesi asli di server.
 */
export const GUEST_COOKIE = "belajar_mode";
export const GUEST_VALUE = "guest";
export const GUEST_MAX_AGE = 60 * 60 * 24 * 365; // 1 tahun

export function isGuestValue(value: string | undefined | null): boolean {
  return value === GUEST_VALUE;
}

/** Baca cookie mode tamu di browser (cookie ini sengaja tidak httpOnly). */
export function hasGuestCookie(cookieString: string): boolean {
  return cookieString.split(";").some((part) => {
    const [k, ...v] = part.trim().split("=");
    return k === GUEST_COOKIE && isGuestValue(v.join("="));
  });
}

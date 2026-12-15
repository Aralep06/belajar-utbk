/**
 * Pesan untuk kode `?error=` yang dikirim Better Auth setelah alur Google (masuk atau menautkan).
 * Kode tidak dikenal mendapat pesan umum; kode mentah tidak pernah ditampilkan.
 */
const MESSAGES: Record<string, string> = {
  access_denied: "Masuk dengan Google dibatalkan. Kamu bisa mencoba lagi atau memakai email dan password.",
  account_not_linked:
    "Email ini sudah terdaftar dengan password. Masuk dengan password dulu, lalu tautkan Google di halaman Akun.",
  email_does_not_match: "Akun Google yang dipilih memakai email lain. Pilih akun Google dengan email yang sama.",
  account_already_linked_to_different_user: "Akun Google ini sudah tertaut ke akun lain.",
  email_not_verified: "Email akun Google ini belum terverifikasi oleh Google.",
  email_not_found: "Google tidak memberikan alamat email. Coba akun Google lain.",
  state_not_found: "Sesi masuk dengan Google kedaluwarsa. Coba lagi.",
  state_mismatch: "Sesi masuk dengan Google kedaluwarsa. Coba lagi.",
  please_restart_the_process: "Sesi masuk dengan Google kedaluwarsa. Coba lagi.",
};

export const OAUTH_GENERIC = "Masuk dengan Google gagal. Coba lagi sebentar lagi.";

export function oauthErrorMessage(code: string | string[] | undefined | null): string | null {
  const value = Array.isArray(code) ? code[0] : code;
  if (!value) return null;
  return MESSAGES[value.toLowerCase()] ?? OAUTH_GENERIC;
}

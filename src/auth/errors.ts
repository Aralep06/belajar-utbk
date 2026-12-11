/** Pesan kesalahan autentikasi dalam bahasa Indonesia, dipetakan dari kode error Better Auth. */

export const MSG = {
  invalidCredentials: "Email atau password salah.",
  emailTaken: "Email ini sudah terdaftar. Kalau dulu kamu mendaftar dengan Google, masuk dengan Google.",
  tooMany: (seconds?: number) =>
    seconds && seconds > 0
      ? `Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`
      : "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.",
  network: "Tidak bisa terhubung ke server. Periksa koneksi internetmu.",
  generic: "Terjadi kesalahan. Coba lagi sebentar lagi.",
} as const;

type AuthErrorLike = { code?: string; status?: number; message?: string } | null | undefined;

export function authErrorMessage(error: AuthErrorLike, retryAfterSeconds?: number): string {
  if (!error) return MSG.generic;
  if (error.status === 429) return MSG.tooMany(retryAfterSeconds);
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_EMAIL":
    case "INVALID_PASSWORD":
    case "CREDENTIAL_ACCOUNT_NOT_FOUND":
    case "USER_NOT_FOUND":
      return MSG.invalidCredentials;
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return MSG.emailTaken;
    case "PASSWORD_TOO_SHORT":
      return "Password terlalu pendek.";
    case "PASSWORD_TOO_LONG":
      return "Password terlalu panjang.";
    case "VALIDATION_ERROR":
      // Pesan dari validasi Zod di server sudah berbahasa Indonesia.
      return error.message || MSG.generic;
    default:
      if (error.status === 0 || error.status === undefined) return MSG.network;
      return MSG.generic;
  }
}

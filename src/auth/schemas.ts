import { z } from "zod";

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

const email = z
  .string()
  .trim()
  .min(1, "Email wajib diisi.")
  .max(254, "Email terlalu panjang.")
  .pipe(z.email("Format email tidak valid."))
  .transform((v) => v.toLowerCase());

const password = z
  .string()
  .min(PASSWORD_MIN, `Password minimal ${PASSWORD_MIN} karakter.`)
  .max(PASSWORD_MAX, `Password maksimal ${PASSWORD_MAX} karakter.`);

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Password wajib diisi.").max(PASSWORD_MAX, "Email atau password salah."),
});

const name = z.string().trim().min(1, "Nama wajib diisi.").max(80, "Nama maksimal 80 karakter.");

/** Body yang dikirim ke server saat daftar (dicek lagi di hook server). */
export const signUpBodySchema = z.object({ name, email, password });

/** Formulir daftar di klien: ditambah konfirmasi password. */
export const signUpSchema = z
  .object({ name, email, password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama.",
  });

/** Pesan galat pertama per field, untuk ditampilkan di bawah input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_");
    out[key] ??= issue.message;
  }
  return out;
}

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;

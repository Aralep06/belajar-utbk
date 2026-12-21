import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { customSession } from "better-auth/plugins";
import { PRODUCTION_URL } from "@/config/site";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { PASSWORD_MAX, PASSWORD_MIN, signInSchema, signUpBodySchema } from "./schemas";

const DAY = 60 * 60 * 24;

const NO_OAUTH_TOKENS = {
  accessToken: null,
  refreshToken: null,
  idToken: null,
  accessTokenExpiresAt: null,
  refreshTokenExpiresAt: null,
};

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

/** Google hanya aktif kalau Client ID dan Secret diisi (lihat docs/setup-auth.md). */
export const googleEnabled = Boolean(googleClientId && googleClientSecret);

export const auth = betterAuth({
  appName: "Belajar UTBK",
  // baseURL dan secret dibaca dari BETTER_AUTH_URL dan BETTER_AUTH_SECRET.
  database: drizzleAdapter(db, { provider: "pg", schema }),
  trustedOrigins: [PRODUCTION_URL, "http://localhost:3000"],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
    autoSignIn: true,
    requireEmailVerification: false,
  },
  socialProviders:
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            prompt: "select_account",
            // Data minimal: foto profil Google tidak dipakai, jadi tidak disimpan.
            mapProfileToUser: () => ({ image: undefined }),
          },
        }
      : {},
  user: {
    // Hapus akun dari halaman Akun: butuh password (akun berpassword) atau sesi segar (akun Google saja).
    // Baris session, account, dan semua tabel progres ikut terhapus (onDelete: cascade).
    deleteUser: { enabled: true },
  },
  databaseHooks: {
    // Data minimal: alamat IP dan user agent tidak disimpan di sesi (rate limit punya tabel sendiri).
    session: {
      create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) },
    },
    // Token Google (access/refresh/id) tidak dipakai setelah masuk, jadi tidak disimpan.
    account: {
      create: { before: async (account) => ({ data: { ...account, ...NO_OAUTH_TOKENS } }) },
      update: {
        before: async (account) => ({
          data: "accessToken" in account || "refreshToken" in account || "idToken" in account
            ? { ...account, ...NO_OAUTH_TOKENS }
            : account,
        }),
      },
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      // Google tidak boleh otomatis menempel ke akun email+password yang emailnya belum
      // diverifikasi. Penautan hanya lewat halaman Akun (linkSocial) setelah masuk.
      disableImplicitLinking: true,
      trustedProviders: [],
    },
  },
  session: {
    expiresIn: 30 * DAY,
    updateAge: DAY,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
      strategy: "jwt",
    },
  },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
    },
  },
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  telemetry: { enabled: false },
  // Galat OAuth tanpa errorCallbackURL (mis. state kedaluwarsa) diarahkan ke halaman masuk, bukan halaman bawaan.
  onAPIError: { errorURL: "/masuk" },
  hooks: {
    // Validasi ulang input di server dengan skema Zod yang sama dengan formulir.
    before: createAuthMiddleware(async (ctx) => {
      const schema =
        ctx.path === "/sign-up/email" ? signUpBodySchema : ctx.path === "/sign-in/email" ? signInSchema : null;
      if (!schema) return;
      const parsed = schema.safeParse(ctx.body);
      if (!parsed.success) {
        throw new APIError("BAD_REQUEST", { code: "VALIDATION_ERROR", message: parsed.error.issues[0].message });
      }
      return { context: { ...ctx, body: { ...ctx.body, ...parsed.data } } };
    }),
  },
  plugins: [
    // Respons sesi ke klien tanpa token: token hanya ada di cookie httpOnly.
    customSession(async ({ user, session }) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { token, ipAddress, userAgent, ...safeSession } = session;
      return { user, session: safeSession };
    }),
    // nextCookies harus plugin terakhir.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;

// Better Auth menyiapkan konteksnya sebagai promise saat modul dimuat. Kalau konfigurasi belum lengkap
// (mis. BETTER_AUTH_SECRET belum diisi di Vercel), promise itu ditolak. Tanpa penangan, penolakan itu
// menjadi unhandledRejection yang menjatuhkan middleware sehingga SEMUA halaman error 500.
// Dengan penangan ini, halaman publik dan mode tamu tetap jalan; endpoint auth tetap gagal dengan jelas.
auth.$context.catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[auth] Konfigurasi Better Auth belum lengkap: ${message} Lihat docs/setup-auth.md.`);
});

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { PRODUCTION_URL } from "@/config/site";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { PASSWORD_MAX, PASSWORD_MIN } from "./schemas";

const DAY = 60 * 60 * 24;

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
          },
        }
      : {},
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
  // nextCookies harus plugin terakhir.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;

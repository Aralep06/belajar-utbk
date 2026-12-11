import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Baca .env.local seperti Next.js (di Vercel, variabel sudah ada di environment).
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
  strict: true,
  verbose: true,
});

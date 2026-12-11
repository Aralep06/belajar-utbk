import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Koneksi Postgres (Neon di production). Satu Pool per proses; di mode dev, simpan di globalThis
 * supaya hot reload tidak membuka koneksi baru terus-menerus.
 */
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function createPool(): Pool {
  // Pool belum membuka koneksi sampai ada kueri, jadi build tetap jalan tanpa DATABASE_URL.
  // Kueri pertama akan gagal dengan jelas kalau variabelnya kosong (lihat docs/setup-auth.md).
  return new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
}

export const pool = globalForDb.pgPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

export const db = drizzle(pool, { schema });
export type Db = typeof db;

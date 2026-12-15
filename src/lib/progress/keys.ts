/**
 * Kunci localStorage. Progres dipisah per mode supaya data tamu dan data tiap akun tidak tercampur:
 * - `belajar-utbk:progress:guest`           progres mode tamu (juga pengunjung yang belum memilih)
 * - `belajar-utbk:progress:user:<id>`       progres akun <id> di perangkat ini
 * - `belajar-utbk:scope`                    mode yang sedang aktif ("guest" atau "user:<id>")
 * Data lama `belajar-utbk:v1` dipindah ke kunci tamu saat pertama dibaca (lihat store.ts).
 */
export const LEGACY_STORAGE_KEY = "belajar-utbk:v1";
export const SCOPE_KEY = "belajar-utbk:scope";
export const PROGRESS_PREFIX = "belajar-utbk:progress:";

export type Scope = "guest" | `user:${string}`;
export const GUEST_SCOPE: Scope = "guest";

export const userScope = (userId: string): Scope => `user:${userId}`;

export function isScope(value: unknown): value is Scope {
  return value === "guest" || (typeof value === "string" && /^user:[A-Za-z0-9_-]{1,100}$/.test(value));
}

export const progressKey = (scope: Scope) => `${PROGRESS_PREFIX}${scope}`;

/** Dijalankan sebelum halaman tampil supaya mode gelap tidak berkedip. Membaca progres mode yang aktif. */
export const themeInitScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(SCOPE_KEY)})||"guest";var r=localStorage.getItem(${JSON.stringify(
  PROGRESS_PREFIX,
)}+s)||localStorage.getItem(${JSON.stringify(LEGACY_STORAGE_KEY)})||"{}";var t=(JSON.parse(r).settings||{}).theme||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

/** Kunci sesi ujian yang sedang berjalan, per mode (bisa dilanjutkan setelah halaman dimuat ulang). */
export const examKey = (name: string, scope: Scope) => `belajar-utbk:sesi:${scope}:${name}`;
/** Kunci sesi ujian sebelum mode dipisah; hanya dibaca untuk mode tamu. */
export const legacyExamKey = (name: string) => `belajar-utbk:sesi:${name}`;
export const examPrefix = (scope: Scope) => `belajar-utbk:sesi:${scope}:`;

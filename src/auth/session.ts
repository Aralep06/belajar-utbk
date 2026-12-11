import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./server";
import { GUEST_COOKIE, isGuestValue } from "./guest";
import { signInHref } from "./redirect";

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;
export type AuthUser = AuthSession["user"];

/** Sesi pengguna dari cookie request ini (diperiksa ke server Better Auth), atau null. */
export async function getSession(): Promise<AuthSession | null> {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    // Database tidak bisa dihubungi: perlakukan sebagai belum masuk, tanpa me-log isi cookie.
    return null;
  }
}

/** Untuk halaman khusus akun: kembalikan pengguna atau alihkan ke /masuk?next=<path>. */
export async function requireUser(nextPath: string): Promise<AuthUser> {
  const session = await getSession();
  if (!session) redirect(signInHref(nextPath));
  return session.user;
}

export type Viewer = { kind: "user"; user: AuthUser } | { kind: "guest" } | { kind: "none" };

/** Siapa yang membuka halaman: pengguna masuk, tamu (cookie mode tamu), atau belum memilih. */
export async function getViewer(): Promise<Viewer> {
  const session = await getSession();
  if (session) return { kind: "user", user: session.user };
  const jar = await cookies();
  if (isGuestValue(jar.get(GUEST_COOKIE)?.value)) return { kind: "guest" };
  return { kind: "none" };
}

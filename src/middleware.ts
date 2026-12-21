import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth/server";
import { GUEST_COOKIE, isGuestValue } from "@/auth/guest";
import { signInHref } from "@/auth/redirect";
import { canAccess } from "@/auth/access";

/**
 * Lapisan pertama perlindungan halaman (Next 15.5, runtime nodejs supaya bisa memanggil auth.api.getSession).
 * Aturannya di src/auth/access.ts; /api/*, data statis, dan aset dikecualikan lewat matcher.
 * Kalau ditolak, pengunjung diarahkan ke /masuk?next=<path>.
 * Halaman dan API akun tetap memeriksa sesi sendiri; middleware ini bukan satu-satunya pengaman.
 */
async function hasSession(request: NextRequest): Promise<boolean> {
  // Tanpa cookie sesi sama sekali, tidak perlu bertanya ke server auth.
  if (!getSessionCookie(request)) return false;
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  return Boolean(session);
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const allowed = await canAccess(pathname, {
    guest: isGuestValue(request.cookies.get(GUEST_COOKIE)?.value),
    hasSession: () => hasSession(request),
  });
  if (allowed) return NextResponse.next();

  return NextResponse.redirect(new URL(signInHref(pathname + search), request.url));
}

export const config = {
  runtime: "nodejs",
  // Semua path kecuali API, data soal statis, file Next, dan aset publik.
  matcher: [
    "/((?!api/|data/|_next/|icons/|favicon\\.ico|icon\\.svg|manifest\\.webmanifest|sw\\.js|robots\\.txt|sitemap\\.xml).*)",
  ],
};

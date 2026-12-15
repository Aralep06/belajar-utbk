import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth/server";
import { GUEST_COOKIE, isGuestValue } from "@/auth/guest";
import { signInHref } from "@/auth/redirect";

/**
 * Lapisan pertama perlindungan halaman (Next 15.5, runtime nodejs supaya bisa memanggil auth.api.getSession).
 * - Publik: /masuk, /daftar, /tentang, /api/*, data statis, dan aset (lihat matcher).
 * - Halaman belajar: pengguna yang masuk atau tamu (cookie mode tamu); selain itu ke /masuk?next=<path>.
 * - Khusus akun: /akun (cookie tamu tidak cukup).
 * Halaman dan API akun tetap memeriksa sesi sendiri; middleware ini bukan satu-satunya pengaman.
 */
const PUBLIC = ["/masuk", "/daftar", "/tentang"];
const ACCOUNT_ONLY = ["/akun"];

const matches = (pathname: string, list: string[]) => list.some((p) => pathname === p || pathname.startsWith(p + "/"));

async function hasSession(request: NextRequest): Promise<boolean> {
  // Tanpa cookie sesi sama sekali, tidak perlu bertanya ke server auth.
  if (!getSessionCookie(request)) return false;
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  return Boolean(session);
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (matches(pathname, PUBLIC)) return NextResponse.next();

  const accountOnly = matches(pathname, ACCOUNT_ONLY);
  if (!accountOnly && isGuestValue(request.cookies.get(GUEST_COOKIE)?.value)) return NextResponse.next();
  if (await hasSession(request)) return NextResponse.next();

  return NextResponse.redirect(new URL(signInHref(pathname + search), request.url));
}

export const config = {
  runtime: "nodejs",
  // Semua path kecuali API, data soal statis, file Next, dan aset publik.
  matcher: [
    "/((?!api/|data/|_next/|icons/|favicon\\.ico|icon\\.svg|manifest\\.webmanifest|sw\\.js|robots\\.txt|sitemap\\.xml).*)",
  ],
};

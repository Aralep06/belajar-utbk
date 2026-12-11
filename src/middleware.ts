import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth/server";
import { signInHref } from "@/auth/redirect";

/**
 * Lapisan pertama perlindungan halaman. Halaman dan API akun tetap memeriksa sesi sendiri
 * (requireUser / getSession), jadi middleware ini bukan satu-satunya pengaman.
 * Next 15.5: runtime nodejs supaya bisa memanggil auth.api.getSession (akses database).
 */
const ACCOUNT_ONLY = ["/akun"];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!ACCOUNT_ONLY.some((p) => pathname === p || pathname.startsWith(p + "/"))) return NextResponse.next();
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  if (session) return NextResponse.next();
  return NextResponse.redirect(new URL(signInHref(pathname + search), request.url));
}

export const config = {
  runtime: "nodejs",
  matcher: ["/akun/:path*"],
};

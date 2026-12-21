import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignInForm } from "@/auth/components/SignInForm";
import { GoogleButton } from "@/auth/components/GoogleButton";
import { GuestButton } from "@/auth/components/GuestButton";
import { OrDivider } from "@/auth/components/OrDivider";
import { oauthErrorMessage } from "@/auth/oauth-errors";
import { safeNext } from "@/auth/redirect";
import { googleEnabled } from "@/auth/server";
import { getSession } from "@/auth/session";
import { SITE_NAME } from "@/config/site";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getSession()) redirect(next);
  const oauthError = oauthErrorMessage(sp.error);
  const daftar = next === "/" ? "/daftar" : `/daftar?next=${encodeURIComponent(next)}`;
  return (
    <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Masuk</h1>
        <p className="text-muted">Masuk supaya progres belajarmu di {SITE_NAME} tersimpan di akun.</p>
      </div>
      {sp.akun === "dihapus" && (
        <p role="status" className="rounded-lg bg-ok-soft p-3 font-semibold text-ok">
          Akunmu dan seluruh progresnya sudah dihapus dari server.
        </p>
      )}
      {oauthError && (
        <p role="alert" className="rounded-lg bg-bad-soft p-3 font-semibold text-bad">
          {oauthError}
        </p>
      )}
      {googleEnabled && (
        <>
          <GoogleButton next={next} errorPage="/masuk" label="Masuk dengan Google" />
          <OrDivider />
        </>
      )}
      <SignInForm next={next} />
      <OrDivider />
      <GuestButton next={next} />
      <p className="text-center text-sm text-muted">
        Dengan masuk, termasuk membuat akun baru lewat Google, kamu menyetujui{" "}
        <Link href="/ketentuan" className="underline underline-offset-4">
          Ketentuan Layanan
        </Link>{" "}
        dan{" "}
        <Link href="/privasi" className="underline underline-offset-4">
          Kebijakan Privasi
        </Link>
        . Belum 18 tahun? Minta izin orang tua atau wali sebelum membuat akun.
      </p>
      <p className="text-center text-sm">
        Belum punya akun?{" "}
        <Link href={daftar} className="font-semibold text-brand underline underline-offset-4">
          Daftar
        </Link>
      </p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { DeleteAccountButton } from "@/auth/components/DeleteAccountButton";
import { LinkGoogleButton } from "@/auth/components/LinkGoogleButton";
import { SignOutButton } from "@/auth/components/SignOutButton";
import { SyncStatusText } from "@/auth/components/SyncStatusText";
import { UnlinkGoogleButton } from "@/auth/components/UnlinkGoogleButton";
import { oauthErrorMessage } from "@/auth/oauth-errors";
import { auth, googleEnabled } from "@/auth/server";
import { requireUser } from "@/auth/session";

export const metadata: Metadata = { title: "Akun", robots: { index: false } };
export const dynamic = "force-dynamic";

const PROVIDER_LABEL: Record<string, string> = { credential: "Email dan password", google: "Google" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const sp = await searchParams;
  // Periksa sesi di sini juga; jangan hanya mengandalkan middleware.
  const user = await requireUser("/akun");
  const accounts = await auth.api.listUserAccounts({ headers: await headers() }).catch(() => []);
  const methods = accounts.map((a) => PROVIDER_LABEL[a.providerId] ?? a.providerId);
  const googleAccount = accounts.find((a) => a.providerId === "google");
  const hasGoogle = Boolean(googleAccount);
  const hasPassword = accounts.some((a) => a.providerId === "credential");
  const linkError = oauthErrorMessage(sp.error);
  const justLinked = sp.tertaut === "google" && hasGoogle;
  const joined = new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(user.createdAt));

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Akun</h1>
      <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Profil</h2>
        <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[10rem_1fr]">
          <dt className="text-muted">Nama</dt>
          <dd className="font-semibold">{user.name}</dd>
          <dt className="text-muted">Email</dt>
          <dd className="font-semibold break-all">{user.email}</dd>
          <dt className="text-muted">Bergabung</dt>
          <dd>{joined}</dd>
          <dt className="text-muted">Cara masuk</dt>
          <dd>{methods.length ? methods.join(", ") : "-"}</dd>
        </dl>
        <SyncStatusText />
      </section>
      {(googleEnabled || hasGoogle) && (
        <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-bold">Google</h2>
          {linkError && (
            <p role="alert" className="rounded-lg bg-bad-soft p-3 font-semibold text-bad">
              {linkError}
            </p>
          )}
          {justLinked && (
            <p role="status" className="rounded-lg bg-ok-soft p-3 font-semibold text-ok">
              Google berhasil ditautkan. Sekarang kamu bisa masuk dengan Google.
            </p>
          )}
          {hasGoogle ? (
            <>
              <p className="text-sm text-muted">Akun Google sudah tertaut. Kamu bisa masuk dengan Google.</p>
              {hasPassword && googleAccount && (
                <div className="flex flex-wrap items-center gap-3">
                  <UnlinkGoogleButton accountId={googleAccount.id} />
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-sm text-muted">
                Tautkan akun Google dengan email yang sama ({user.email}) supaya bisa masuk dengan Google.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <LinkGoogleButton />
              </div>
            </>
          )}
        </section>
      )}
      <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Keluar</h2>
        <p className="text-sm text-muted">Keluar dari akun di perangkat ini. Sesi di server langsung dicabut.</p>
        <div className="flex flex-wrap items-center gap-3">
          <SignOutButton className="rounded-lg border-2 border-bad px-4 py-2 font-semibold text-bad disabled:opacity-60" />
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Hapus akun</h2>
        <p className="text-sm text-muted">
          Menghapus akun, tautan Google, dan seluruh progres di server secara permanen.{" "}
          {hasPassword
            ? "Kamu akan diminta memasukkan password."
            : "Demi keamanan, kalau sudah lebih dari sehari sejak terakhir masuk, keluar lalu masuk lagi dulu."}{" "}
          Lihat <Link href="/privasi" className="underline">Kebijakan Privasi</Link>.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <DeleteAccountButton userId={user.id} hasPassword={hasPassword} />
        </div>
      </section>
    </div>
  );
}

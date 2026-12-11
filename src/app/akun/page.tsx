import type { Metadata } from "next";
import { headers } from "next/headers";
import { SignOutButton } from "@/auth/components/SignOutButton";
import { auth } from "@/auth/server";
import { requireUser } from "@/auth/session";

export const metadata: Metadata = { title: "Akun", robots: { index: false } };
export const dynamic = "force-dynamic";

const PROVIDER_LABEL: Record<string, string> = { credential: "Email dan password", google: "Google" };

export default async function Page() {
  // Periksa sesi di sini juga; jangan hanya mengandalkan middleware.
  const user = await requireUser("/akun");
  const accounts = await auth.api.listUserAccounts({ headers: await headers() }).catch(() => []);
  const methods = accounts.map((a) => PROVIDER_LABEL[a.providerId] ?? a.providerId);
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
      </section>
      <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold">Keluar</h2>
        <p className="text-sm text-muted">Keluar dari akun di perangkat ini. Sesi di server langsung dicabut.</p>
        <div className="flex flex-wrap items-center gap-3">
          <SignOutButton className="rounded-lg border-2 border-bad px-4 py-2 font-semibold text-bad disabled:opacity-60" />
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/auth/components/SignUpForm";
import { safeNext } from "@/auth/redirect";
import { getSession } from "@/auth/session";

export const metadata: Metadata = { title: "Daftar", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[]>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getSession()) redirect(next);
  const masuk = next === "/" ? "/masuk" : `/masuk?next=${encodeURIComponent(next)}`;
  return (
    <div className="space-y-6 rounded-2xl border border-line bg-surface p-6 sm:p-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold">Daftar</h1>
        <p className="text-muted">Buat akun gratis untuk menyimpan progres belajarmu.</p>
      </div>
      <SignUpForm next={next} />
      <p className="text-center text-sm">
        Sudah punya akun?{" "}
        <Link href={masuk} className="font-semibold text-brand underline underline-offset-4">
          Masuk
        </Link>
      </p>
    </div>
  );
}

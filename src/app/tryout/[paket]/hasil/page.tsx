import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TryoutResultView } from "@/components/ujian/Tryout";
import { getTryout, getTryouts } from "@/lib/content/load";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTryouts().map((t) => ({ paket: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ paket: string }> }): Promise<Metadata> {
  const { paket } = await params;
  return { title: `Hasil ${getTryout(paket)?.title ?? "tryout"}` };
}

export default async function Page({ params }: { params: Promise<{ paket: string }> }) {
  const { paket } = await params;
  if (!getTryout(paket)) notFound();
  return (
    <Suspense fallback={<p className="text-muted">Memuat hasil ...</p>}>
      <TryoutResultView paket={paket} />
    </Suspense>
  );
}

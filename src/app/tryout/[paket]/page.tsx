import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TryoutRunner } from "@/components/ujian/Tryout";
import { getTryout, getTryouts } from "@/lib/content/load";

export const dynamicParams = false;

export function generateStaticParams() {
  return getTryouts().map((t) => ({ paket: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ paket: string }> }): Promise<Metadata> {
  const { paket } = await params;
  return { title: getTryout(paket)?.title ?? "Tryout" };
}

export default async function Page({ params }: { params: Promise<{ paket: string }> }) {
  const { paket } = await params;
  if (!getTryout(paket)) notFound();
  return <TryoutRunner paket={paket} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RealSetPractice } from "@/components/ujian/RealSetPractice";
import { findRealSet, getRealBanks } from "@/lib/content/load";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRealBanks().flatMap((b) => b.sets.map((s) => ({ set: s.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ set: string }> }): Promise<Metadata> {
  const { set } = await params;
  const found = findRealSet(set);
  return { title: found ? `${found.bank.title}: ${found.set.title}` : "Soal SNBT" };
}

export default async function Page({ params }: { params: Promise<{ set: string }> }) {
  const { set } = await params;
  const found = findRealSet(set);
  if (!found) notFound();
  return (
    <RealSetPractice
      bankId={found.bank.id}
      setId={found.set.id}
      title={`${found.bank.title}: ${found.set.title}`}
      subtest={found.bank.subtest}
      source={found.bank.source}
    />
  );
}

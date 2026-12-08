import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Diagnostic } from "@/components/ujian/Diagnostic";
import { SUBTEST_IDS, getSubtest, isSubtestId } from "@/config/subtests";

export function generateStaticParams() {
  return SUBTEST_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: isSubtestId(id) ? `Diagnostik ${getSubtest(id).name}` : "Diagnostik" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSubtestId(id)) notFound();
  return <Diagnostic subtest={id} />;
}

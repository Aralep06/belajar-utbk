import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { SUBTEST_IDS, getSubtest, isSubtestId } from "@/config/subtests";

export function generateStaticParams() {
  return SUBTEST_IDS.map((id) => ({ id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSubtestId(id)) notFound();
  return <ComingSoon title={`Latihan ${getSubtest(id).name}`} phase="Fase 4">Soal campuran dengan timer sesuai rasio waktu asli.</ComingSoon>;
}

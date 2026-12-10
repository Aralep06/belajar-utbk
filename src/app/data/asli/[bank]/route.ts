import { clientBundle, getRealBank, getRealBanks, realBankInfo } from "@/lib/content/load";

/** Bank soal asli satu subtes sebagai JSON statis: info set beserta soal dan stimulus (HTML hasil render). */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getRealBanks().map((b) => ({ bank: b.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ bank: string }> }) {
  const { bank } = await params;
  const b = getRealBank(bank);
  if (!b) return new Response("Tidak ditemukan", { status: 404 });
  return Response.json({ bank: realBankInfo(b), ...clientBundle(b.sets.flatMap((s) => s.questions)) });
}

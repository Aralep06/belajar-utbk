import { getAllPtn } from "@/lib/ptn/load";

/** Program studi satu PTN beserta kuota dan peminatnya sebagai JSON statis. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPtn().map((p) => ({ kode: String(p.code) }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const ptn = getAllPtn().find((p) => String(p.code) === kode);
  if (!ptn) return new Response("Tidak ditemukan", { status: 404 });
  return Response.json(ptn.prodi);
}

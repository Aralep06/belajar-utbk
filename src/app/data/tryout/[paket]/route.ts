import { getTryout, getTryouts, stimuliFor } from "@/lib/content/load";

/** Paket tryout sebagai JSON statis beserta stimulusnya. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getTryouts().map((t) => ({ paket: t.id }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ paket: string }> }) {
  const { paket } = await params;
  const t = getTryout(paket);
  if (!t) return new Response("Tidak ditemukan", { status: 404 });
  return Response.json({ tryout: t, stimuli: stimuliFor(t.subtests.flatMap((s) => s.questions)) });
}

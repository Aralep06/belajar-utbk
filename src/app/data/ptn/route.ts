import { getPtnList } from "@/lib/ptn/load";

/** Daftar PTN sebagai JSON statis. Prodinya dimuat terpisah per PTN di /data/ptn/<kode>. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(getPtnList());
}

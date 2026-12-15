import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth/server";
import { loadProgress, savePush } from "@/db/progress";
import { SYNC_LIMITS, pushPayloadSchema } from "@/lib/progress/sync-model";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store, max-age=0" };

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

/** Selalu periksa sesi asli di server; cookie mode tamu tidak berlaku di sini. */
async function userId(request: NextRequest): Promise<string | null> {
  const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
  return session?.user.id ?? null;
}

export async function GET(request: NextRequest) {
  const uid = await userId(request);
  if (!uid) return json({ error: "Harus masuk." }, 401);
  try {
    return json(await loadProgress(uid));
  } catch {
    return json({ error: "Gagal memuat progres." }, 503);
  }
}

/** Tolak permintaan tulis dari situs lain (lapisan tambahan di atas cookie SameSite=Lax). */
function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return !origin || origin === request.nextUrl.origin || origin === process.env.BETTER_AUTH_URL;
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: "Asal permintaan tidak diizinkan." }, 403);
  const uid = await userId(request);
  if (!uid) return json({ error: "Harus masuk." }, 401);

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > SYNC_LIMITS.bodyBytes) return json({ error: "Data terlalu besar." }, 413);
  const text = await request.text();
  if (new TextEncoder().encode(text).length > SYNC_LIMITS.bodyBytes) return json({ error: "Data terlalu besar." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return json({ error: "Format data tidak valid." }, 400);
  }
  const parsed = pushPayloadSchema.safeParse(body);
  if (!parsed.success) return json({ error: "Format data tidak valid." }, 400);

  try {
    await savePush(uid, parsed.data);
    return json({ ok: true });
  } catch {
    return json({ error: "Gagal menyimpan progres." }, 503);
  }
}

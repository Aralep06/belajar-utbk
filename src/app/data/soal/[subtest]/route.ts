import { SUBTEST_IDS, isSubtestId } from "@/config/subtests";
import { getQuestions, stimuliFor, type QuestionBundle } from "@/lib/content/load";

/** Soal latihan satu subtes sebagai JSON statis, dimuat klien untuk latihan berwaktu, diagnostik, dan bank kesalahan. */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return SUBTEST_IDS.map((subtest) => ({ subtest }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ subtest: string }> }) {
  const { subtest } = await params;
  if (!isSubtestId(subtest)) return new Response("Tidak ditemukan", { status: 404 });
  const questions = getQuestions(subtest);
  const body: QuestionBundle = { questions, stimuli: stimuliFor(questions) };
  return Response.json(body);
}

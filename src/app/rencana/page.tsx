import { StudyPlan } from "@/components/rencana/StudyPlan";
import { SUBTEST_IDS } from "@/config/subtests";
import { getQuestionIndex } from "@/lib/content/load";

export const metadata = { title: "Rencana belajar" };

export default function Page() {
  return <StudyPlan questions={getQuestionIndex(SUBTEST_IDS)} />;
}

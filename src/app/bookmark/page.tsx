import { QuestionCollection } from "@/components/ujian/QuestionCollection";
import { getRealBanks, getTryouts } from "@/lib/content/load";

export const metadata = { title: "Bookmark" };

export default function Page() {
  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold">Bookmark</h1>
        <p className="text-lg text-muted">Soal yang kamu tandai dengan ☆ Tandai, terbaru di atas.</p>
      </div>
      <QuestionCollection kind="bookmark" tryoutIds={getTryouts().map((t) => t.id)} realBankIds={getRealBanks().map((b) => b.id)} />
    </div>
  );
}

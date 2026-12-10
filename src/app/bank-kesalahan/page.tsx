import { QuestionCollection } from "@/components/ujian/QuestionCollection";
import { getRealBanks, getTryouts } from "@/lib/content/load";

export const metadata = { title: "Bank kesalahan" };

export default function Page() {
  return (
    <div className="space-y-6">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold">Bank kesalahan</h1>
        <p className="text-lg text-muted">Semua soal yang pernah kamu jawab salah, dari latihan topik, latihan subtes, diagnostik, maupun tryout. Kerjakan ulang sampai benar.</p>
      </div>
      <QuestionCollection kind="kesalahan" tryoutIds={getTryouts().map((t) => t.id)} realBankIds={getRealBanks().map((b) => b.id)} />
    </div>
  );
}

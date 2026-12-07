import { Dashboard } from "@/components/dashboard/Dashboard";
import { SITE_NAME } from "@/config/site";
import { SUBTESTS, SUBTEST_IDS, formatMinutes, totalMinutes, totalQuestions } from "@/config/subtests";
import { getQuestionIndex } from "@/lib/content/load";

export default function Home() {
  const subtests = SUBTESTS.map((s) => ({
    id: s.id,
    name: s.name,
    shortName: s.shortName,
    topics: s.topics.map((t) => ({ slug: t.slug, title: t.title })),
  }));
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Halo, pejuang UTBK</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted">
          {SITE_NAME} menyiapkanmu untuk {SUBTESTS.length} subtes UTBK-SNBT: {totalQuestions()} soal dalam{" "}
          {formatMinutes(totalMinutes())}. Mulai dari fundamental, lanjut ke topik UTBK, lalu uji dirimu dengan tryout.
        </p>
      </header>
      <Dashboard subtests={subtests} questions={getQuestionIndex(SUBTEST_IDS)} />
    </div>
  );
}

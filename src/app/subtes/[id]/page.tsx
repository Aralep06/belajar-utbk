import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopicList, type TopicItem } from "@/components/progres/TopicList";
import {
  SUBTEST_IDS,
  formatMinutes,
  getSubtest,
  isSubtestId,
  secondsPerQuestion,
  type TopicKind,
} from "@/config/subtests";
import { getQuestionIndex, hasTopicDoc } from "@/lib/content/load";

export function generateStaticParams() {
  return SUBTEST_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return isSubtestId(id) ? { title: getSubtest(id).name } : {};
}

const KIND_INFO: Record<TopicKind, { title: string; desc: string }> = {
  fundamental: { title: "Fundamental", desc: "Dasar yang harus kuat sebelum masuk soal level UTBK." },
  materi: { title: "Topik UTBK", desc: "Materi dan tipe soal level ujian." },
};

export default async function SubtestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSubtestId(id)) notFound();
  const s = getSubtest(id);
  const questions = getQuestionIndex([id]);
  const sectionTitle = (sec?: string) => s.sections?.find((x) => x.id === sec)?.title;

  const stats = [
    { label: "Soal", value: String(s.questions) },
    { label: "Waktu", value: formatMinutes(s.minutes) },
    { label: "Rata-rata per soal", value: `${Math.round(secondsPerQuestion(s))} detik` },
  ];

  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <p className="text-sm font-semibold text-accent-ink">
          {s.group === "TPS" ? "Tes Potensi Skolastik" : "Literasi"} · {s.shortName}
        </p>
        <h1 className="text-3xl font-bold sm:text-4xl">{s.name}</h1>
        <dl className="grid max-w-xl grid-cols-3 gap-3">
          {stats.map((x) => (
            <div key={x.label} className="rounded-xl border border-line bg-surface p-3">
              <dt className="text-xs text-muted">{x.label}</dt>
              <dd className="text-lg font-bold tabular-nums">{x.value}</dd>
            </div>
          ))}
        </dl>
        {s.sections && (
          <p className="text-sm text-muted">
            Terbagi {s.sections.length} bagian:{" "}
            {s.sections.map((x) => `${x.title} (${x.questions} soal, ${formatMinutes(x.minutes)})`).join("; ")}.
          </p>
        )}
        <div>
          <h2 className="mb-1 font-semibold">Kemampuan yang diuji</h2>
          <ul className="list-disc pl-5 text-muted">
            {s.skills.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/subtes/${s.id}/diagnostik`} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Tes diagnostik
          </Link>
          <Link href={`/latihan/${s.id}`} className="rounded-lg border border-line px-4 py-2 font-semibold hover:bg-surface-2">
            Latihan berwaktu
          </Link>
        </div>
      </header>

      {(["fundamental", "materi"] as const).map((kind) => {
        const items: TopicItem[] = s.topics
          .filter((t) => t.kind === kind)
          .map((t) => ({
            slug: t.slug,
            title: t.title,
            hasDoc: hasTopicDoc(s.id, t.slug),
            sectionTitle: kind === "materi" ? sectionTitle(t.section) : undefined,
          }));
        return (
          <section key={kind} aria-labelledby={`kelompok-${kind}`} className="space-y-3">
            <div>
              <h2 id={`kelompok-${kind}`} className="text-2xl font-bold">
                {KIND_INFO[kind].title}
              </h2>
              <p className="text-muted">{KIND_INFO[kind].desc}</p>
            </div>
            <TopicList subtest={s.id} topics={items} questions={questions} />
          </section>
        );
      })}
    </div>
  );
}

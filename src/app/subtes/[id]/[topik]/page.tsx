import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MdxContent } from "@/components/mdx/MdxContent";
import { MarkReadButton } from "@/components/progres/MarkReadButton";
import { TopicPractice } from "@/components/soal/TopicPractice";
import { TOPIC_SECTIONS } from "@/config/topic-page";
import { SUBTESTS, getSubtest, isSubtestId } from "@/config/subtests";
import { getTopicDoc, getTopicQuestions, stimuliFor } from "@/lib/content/load";

export function generateStaticParams() {
  return SUBTESTS.flatMap((s) => s.topics.map((t) => ({ id: s.id, topik: t.slug })));
}

export const dynamicParams = false;

type Params = { params: Promise<{ id: string; topik: string }> };

function find(id: string, slug: string) {
  if (!isSubtestId(id)) return null;
  const s = getSubtest(id);
  const index = s.topics.findIndex((t) => t.slug === slug);
  return index < 0 ? null : { s, topic: s.topics[index], index };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id, topik } = await params;
  const f = find(id, topik);
  return f ? { title: `${f.topic.title} · ${f.s.shortName}` } : {};
}

export default async function TopicPage({ params }: Params) {
  const { id, topik } = await params;
  const f = find(id, topik);
  if (!f) notFound();
  const { s, topic, index } = f;
  const doc = getTopicDoc(s.id, topic.slug);
  const questions = getTopicQuestions(s.id, topic.slug);
  const prev = s.topics[index - 1];
  const next = s.topics[index + 1];
  const sectionTitle = s.sections?.find((x) => x.id === topic.section)?.title;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_14rem]">
      <article className="min-w-0 space-y-8">
        <header className="space-y-3">
          <nav aria-label="Jejak halaman" className="text-sm text-muted">
            <Link href={`/subtes/${s.id}`} className="underline underline-offset-4">
              {s.name}
            </Link>{" "}
            / {topic.kind === "fundamental" ? "Fundamental" : "Topik UTBK"}
            {sectionTitle && topic.kind === "materi" ? ` / ${sectionTitle}` : ""}
          </nav>
          <h1 className="text-3xl font-bold sm:text-4xl">{topic.title}</h1>
          {doc?.frontmatter.summary && <p className="max-w-2xl text-lg text-muted">{doc.frontmatter.summary}</p>}
        </header>

        {doc ? (
          <MdxContent source={doc.body} />
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-surface p-5 text-muted">
            Materi topik ini sedang ditulis.
          </p>
        )}

        <div className="no-print">
          <MarkReadButton subtest={s.id} topic={topic.slug} />
        </div>

        <section aria-labelledby="latihan-topik" className="no-print space-y-4">
          <div>
            <h2 id="latihan-topik" className="text-2xl font-bold">
              Latihan topik
            </h2>
            <p className="text-muted">Tanpa timer. Jawabanmu langsung dicek, lalu pembahasan muncul.</p>
          </div>
          <TopicPractice questions={questions} stimuli={stimuliFor(questions)} />
        </section>

        <nav aria-label="Topik lain" className="no-print flex flex-wrap justify-between gap-3 border-t border-line pt-6">
          {prev ? (
            <Link href={`/subtes/${s.id}/${prev.slug}`} className="text-brand underline underline-offset-4">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/subtes/${s.id}/${next.slug}`} className="text-right text-brand underline underline-offset-4">
              {next.title} →
            </Link>
          )}
        </nav>
      </article>

      <aside className="no-print hidden lg:block">
        <nav aria-label="Isi halaman" className="sticky top-28 space-y-1 text-sm">
          <p className="mb-2 font-semibold">Di halaman ini</p>
          {TOPIC_SECTIONS.filter((x) => doc || !x.inMdx).map((x) => (
            <a key={x.id} href={`#${x.id}`} className="block rounded px-2 py-1 text-muted hover:bg-surface-2 hover:text-ink">
              {x.title}
            </a>
          ))}
        </nav>
      </aside>
    </div>
  );
}

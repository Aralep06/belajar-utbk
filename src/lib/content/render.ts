import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import type { Root, RootContent } from "hast";
import type { Question, Stimulus } from "@/lib/schema";

/** Untuk teks sebaris (opsi, pernyataan, alasan opsi salah): paragraf di tingkat atas dibuka. */
function rehypeUnwrapParagraphs() {
  return (tree: Root) => {
    const out: RootContent[] = [];
    for (const node of tree.children) {
      if (node.type === "element" && node.tagName === "p") out.push(...node.children);
      else out.push(node);
    }
    tree.children = out;
  };
}

// Markdown di konten tidak memakai HTML mentah; remark-rehype tanpa allowDangerousHtml membuangnya.
const block = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkRehype).use(rehypeKatex).use(rehypeStringify);
const inline = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex)
  .use(rehypeUnwrapParagraphs)
  .use(rehypeStringify);

/** Markdown + LaTeX menjadi HTML. Dijalankan saat build supaya klien tidak perlu memuat parser dan KaTeX. */
export function markdownToHtml(md: string, opts: { inline?: boolean } = {}): string {
  return String((opts.inline ? inline : block).processSync(md)).trim();
}

/**
 * Soal dengan semua teks Markdown-nya sudah menjadi HTML. Bentuknya sama dengan `Question` supaya komponen
 * dan penilaian tidak berubah; komponen klien menampilkannya dengan `RichText`.
 */
export function renderQuestion(q: Question): Question {
  const inl = (s: string) => markdownToHtml(s, { inline: true });
  return {
    ...q,
    prompt: markdownToHtml(q.prompt),
    explanation: markdownToHtml(q.explanation),
    ...(q.options && { options: q.options.map((o) => ({ ...o, text: inl(o.text) })) }),
    ...(q.statements && { statements: q.statements.map((s) => ({ ...s, text: inl(s.text) })) }),
    ...(q.whyWrong && { whyWrong: Object.fromEntries(Object.entries(q.whyWrong).map(([k, v]) => [k, inl(v)])) }),
  };
}

export function renderStimulus(s: Stimulus): Stimulus {
  return { ...s, body: markdownToHtml(s.body) };
}

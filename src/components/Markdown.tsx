import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

/** Markdown + LaTeX untuk teks soal, opsi, dan pembahasan. Bisa dipakai di server maupun klien. */
export function Markdown({ children, className = "", inline = false }: { children: string; className?: string; inline?: boolean }) {
  const md = (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={inline ? { p: ({ children }) => <>{children}</> } : undefined}
    >
      {children}
    </ReactMarkdown>
  );
  return inline ? <span className={className}>{md}</span> : <div className={`md ${className}`}>{md}</div>;
}

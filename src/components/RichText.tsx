/**
 * Teks soal, opsi, stimulus, dan pembahasan. HTML-nya dirender dari Markdown + LaTeX saat build
 * (`src/lib/content/render.ts`) dari konten repo sendiri, jadi klien tidak memuat parser maupun KaTeX.
 */
export function RichText({ html, className = "", inline = false }: { html: string; className?: string; inline?: boolean }) {
  return inline ? (
    <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className={`md ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

import type { ReactNode } from "react";

/** Komponen yang boleh dipakai di file MDX materi. */
function Box({ tone, label, children }: { tone: string; label: string; children: ReactNode }) {
  return (
    <aside className={`not-prose my-6 rounded-xl border-l-4 p-4 font-sans text-base leading-relaxed ${tone}`}>
      <p className="mb-1 text-sm font-bold tracking-wide uppercase">{label}</p>
      <div className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5">{children}</div>
    </aside>
  );
}

export function Trik({ children, judul }: { children: ReactNode; judul?: string }) {
  return (
    <Box tone="border-brand bg-brand-soft" label={judul ?? "Trik cepat"}>
      {children}
    </Box>
  );
}

export function Jebakan({ children, judul }: { children: ReactNode; judul?: string }) {
  return (
    <Box tone="border-bad bg-bad-soft" label={judul ?? "Awas jebakan"}>
      {children}
    </Box>
  );
}

export function Catatan({ children, judul }: { children: ReactNode; judul?: string }) {
  return (
    <Box tone="border-accent bg-accent-soft" label={judul ?? "Catatan"}>
      {children}
    </Box>
  );
}

export function Contoh({ children, judul }: { children: ReactNode; judul?: string }) {
  return (
    <section className="my-6 rounded-xl border border-line bg-surface p-4 sm:p-5">
      <p className="mb-2 font-sans text-sm font-bold tracking-wide text-accent-ink uppercase">{judul ?? "Contoh soal"}</p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function Pembahasan({ children }: { children: ReactNode }) {
  return (
    <details className="group mt-3 rounded-lg bg-surface-2/70 p-3">
      <summary className="cursor-pointer font-sans font-semibold text-brand select-none">
        Lihat pembahasan
      </summary>
      <div className="mt-3 space-y-3">{children}</div>
    </details>
  );
}

export function KartuRumus({ children, judul }: { children: ReactNode; judul?: string }) {
  return (
    <section className="kartu-rumus my-6 rounded-xl border-2 border-dashed border-brand/50 bg-surface p-4 sm:p-5">
      <p className="mb-2 font-sans text-sm font-bold tracking-wide text-brand uppercase">{judul ?? "Kartu ringkasan"}</p>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node)
    return textOf((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function H2({ children }: { children?: ReactNode }) {
  return <h2 id={slugify(textOf(children))}>{children}</h2>;
}

export const mdxComponents = { Trik, Jebakan, Catatan, Contoh, Pembahasan, KartuRumus, h2: H2 };

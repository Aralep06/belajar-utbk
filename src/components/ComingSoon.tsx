import Link from "next/link";

export function ComingSoon({ title, phase, children }: { title: string; phase: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="rounded-xl border border-dashed border-line bg-surface p-5 text-muted">
        Halaman ini dibangun di {phase}. {children}
      </p>
      <Link href="/" className="font-semibold text-brand underline underline-offset-4">
        Kembali ke beranda
      </Link>
    </div>
  );
}

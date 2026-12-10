import { getSource } from "@/config/sources";

/** Kredit sumber soal dari pihak luar: nama sumber, penyusun, tautan, dan lisensi. */
export function SourceCredit({ source, sourceRef, long = false }: { source: string; sourceRef?: string; long?: boolean }) {
  const s = getSource(source);
  if (!s) return null;
  return (
    <p className="text-sm text-muted">
      Sumber: {s.title}
      {sourceRef && <> ({sourceRef})</>}, disusun{" "}
      <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        {s.author}
      </a>
      . {long ? `${s.note} Lisensi: ${s.license}.` : "Kunci jawaban tidak resmi."}
    </p>
  );
}

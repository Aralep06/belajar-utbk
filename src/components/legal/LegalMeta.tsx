import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/config/site";

const updated = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" }).format(
  new Date(`${LEGAL_UPDATED}T00:00:00Z`),
);

/** Tanggal pembaruan terakhir halaman hukum. */
export function LegalUpdated() {
  return <p className="font-sans text-sm text-muted">Terakhir diperbarui: {updated}</p>;
}

/** Kalimat kontak pengelola. Kosong kalau CONTACT_EMAIL belum diisi di src/config/site.ts. */
export function LegalContact({ prefix }: { prefix: string }) {
  if (!CONTACT_EMAIL) return null;
  return (
    <p>
      {prefix} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  );
}

import type { Metadata } from "next";
import { SITE_NAME } from "@/config/site";
import {
  ACCOUNT_DATES,
  ACCOUNT_NOTES,
  CONTACTS,
  GOALS,
  OFFICIAL_URL,
  PATHS,
  PORTAL_URL,
  PORTFOLIO_FIELDS,
  PRINCIPLES,
  QUOTA_BASIS,
  SNBP,
  SNBT,
  SNPMB_INFO_SOURCE,
  SNPMB_INFO_UPDATED,
  type DateRow,
} from "@/config/snpmb-2027";
import { SUBTESTS } from "@/config/subtests";

export const metadata: Metadata = {
  title: "Informasi SNPMB 2027",
  description: "Ringkasan jalur, jadwal, syarat, biaya, dan komposisi UTBK-SNBT 2027 dari paparan resmi SNPMB.",
};

const TOC = [
  { id: "sekilas", label: "Tanggal penting UTBK-SNBT" },
  { id: "jalur", label: "Jalur dan kuota" },
  { id: "akun", label: "Registrasi akun" },
  { id: "snbp", label: "SNBP 2027" },
  { id: "snbt", label: "SNBT 2027" },
  { id: "utbk", label: "Komponen UTBK 2027" },
  { id: "kontak", label: "Kontak resmi SNPMB" },
];

const normalize = (name: string) => name.replace(/\bdalam\s+/i, "").trim().toLowerCase();

/** Bandingkan komposisi resmi 2027 dengan format yang dipakai latihan (subtests.ts). */
function formatDiff() {
  const official = SNBT.utbk.groups.flatMap((g) => g.items);
  const officialNames = new Set(official.map((i) => normalize(i.name)));
  const ourNames = new Set(SUBTESTS.map((s) => normalize(s.name)));
  const removed = SUBTESTS.filter((s) => !officialNames.has(normalize(s.name)));
  const added = official.filter((i) => !ourNames.has(normalize(i.name)));
  return { removed, added };
}

function DateTable({ rows, caption }: { rows: DateRow[]; caption: string }) {
  return (
    <table>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Kegiatan</th>
          <th scope="col">Tanggal</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label}>
            <td>
              {r.label}
              {r.isNew ? <NewBadge /> : null}
            </td>
            <td className="whitespace-nowrap">{r.date}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NewBadge() {
  return (
    <span className="ml-2 rounded bg-accent-soft px-1.5 py-0.5 text-xs font-semibold text-accent-ink">baru</span>
  );
}

export default function Page() {
  const updated = new Date(`${SNPMB_INFO_UPDATED}T00:00:00`).toLocaleDateString("id-ID", { dateStyle: "long" });
  const diff = formatDiff();
  const highlights = SNBT.dates.filter((d) =>
    ["Pendaftaran UTBK-SNBT", "Pelaksanaan UTBK", "Pengumuman hasil SNBT"].includes(d.label),
  );

  return (
    <div className="prose-baca space-y-4">
      <h1 className="font-sans text-3xl font-bold">Informasi SNPMB 2027</h1>
      <p className="font-sans text-sm text-muted">
        Ringkasan dari {SNPMB_INFO_SOURCE}. Dicocokkan terakhir {updated}.
      </p>
      <p className="rounded-xl border-l-4 border-accent bg-accent-soft p-4 font-sans">
        {SITE_NAME} bukan situs resmi SNPMB. Jadwal dan ketentuan bisa berubah, jadi selalu cek{" "}
        <a href={OFFICIAL_URL}>snpmb.id</a> sebelum mendaftar.
      </p>

      <ul className="grid gap-3 font-sans sm:grid-cols-3" style={{ listStyle: "none", padding: 0 }}>
        {highlights.map((d) => (
          <li key={d.label} className="rounded-xl border border-line bg-surface p-4" style={{ marginTop: 0 }}>
            <span className="block text-sm text-muted">{d.label}</span>
            <span className="block text-lg font-bold">{d.date}</span>
          </li>
        ))}
      </ul>

      <nav aria-label="Daftar isi" className="font-sans">
        <p className="text-sm font-semibold text-muted">Isi halaman</p>
        <ul>
          {TOC.map((t) => (
            <li key={t.id}>
              <a href={`#${t.id}`}>{t.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <h2 id="sekilas">Tanggal penting UTBK-SNBT 2027</h2>
      <DateTable rows={SNBT.dates} caption="Tanggal penting UTBK-SNBT 2027" />
      <p>
        UTBK dilaksanakan dalam {SNBT.schedule.charAt(0).toLowerCase() + SNBT.schedule.slice(1)}
      </p>

      <h2 id="jalur">Jalur dan kuota</h2>
      <p>SNPMB bertujuan:</p>
      <ol>
        {GOALS.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <p>Prinsipnya: {PRINCIPLES.join(", ").toLowerCase()}.</p>
      <table>
        <caption className="sr-only">Jalur seleksi dan kuota</caption>
        <thead>
          <tr>
            <th scope="col">Jalur</th>
            <th scope="col">Keterangan</th>
            <th scope="col">PTN BLU dan Satker</th>
            <th scope="col">PTNBH</th>
          </tr>
        </thead>
        <tbody>
          {PATHS.map((p) => (
            <tr key={p.name}>
              <th scope="row">{p.name}</th>
              <td>
                {p.full}. {p.notes.join(" ")}
              </td>
              <td>{p.blu}</td>
              <td>{p.ptnbh}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="font-sans text-sm text-muted">Dasar kuota: {QUOTA_BASIS}.</p>

      <h2 id="akun">Registrasi Akun SNPMB</h2>
      <ul>
        {ACCOUNT_NOTES.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <DateTable rows={ACCOUNT_DATES} caption="Jadwal registrasi akun SNPMB" />
      <p>
        Registrasi akun di <a href={PORTAL_URL}>portal.snpmb.id</a>.
      </p>

      <h2 id="snbp">SNBP 2027 (Seleksi Nasional Berdasarkan Prestasi)</h2>
      <p>
        <strong>Peserta:</strong> {SNBP.participants} <strong>Biaya:</strong> {SNBP.cost}
      </p>
      <h3>Ketentuan umum</h3>
      <ol>
        {SNBP.general.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <h3>Kuota sekolah dan siswa eligible</h3>
      <p>Kuota siswa eligible berdasarkan akreditasi sekolah:</p>
      <ul>
        {SNBP.quota.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <p>{SNBP.quotaBonus}</p>
      <p>Siswa eligible:</p>
      <ul>
        {SNBP.eligible.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <h3>Pemeringkatan dan PDSS</h3>
      <ul>
        {[...SNBP.ranking, ...SNBP.pdss].map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <h3>Pilihan program studi</h3>
      <ul>
        {SNBP.programChoice.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <h3>Portofolio</h3>
      <p>{SNBP.portfolio}</p>
      <p>Bidang yang memerlukan portofolio: {PORTFOLIO_FIELDS.join(", ")}.</p>
      <h3>Komponen dan tahapan seleksi</h3>
      <ol>
        {SNBP.components.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
      <p>{SNBP.componentsNote}</p>
      <ol>
        {SNBP.stages.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ol>
      <h3>Sanksi</h3>
      <ul>
        {SNBP.sanctions.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <h3>Tanggal penting SNBP 2027</h3>
      <DateTable rows={SNBP.dates} caption="Tanggal penting SNBP 2027" />

      <h2 id="snbt">SNBT 2027 (Seleksi Nasional Berdasarkan Tes)</h2>
      <h3>Peserta dan biaya</h3>
      <ul>
        {SNBT.participants.map((q) => (
          <li key={q}>{q}</li>
        ))}
      </ul>
      <p>{SNBT.cost}</p>
      <h3>Ketentuan umum</h3>
      <ol>
        {SNBT.general.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <h3>Persyaratan peserta UTBK-SNBT</h3>
      <ol>
        {SNBT.requirements.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <h3>Pilihan program studi</h3>
      <ol>
        {SNBT.programRules.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ol>
      <table>
        <caption className="sr-only">Ketentuan jumlah pilihan program studi SNBT 2027</caption>
        <thead>
          <tr>
            <th scope="col">Jumlah</th>
            <th scope="col">Ketentuan</th>
            <th scope="col">Contoh kombinasi</th>
          </tr>
        </thead>
        <tbody>
          {SNBT.programChoices.map((c) => (
            <tr key={c.count}>
              <th scope="row" className="whitespace-nowrap">
                {c.count}
              </th>
              <td>{c.rule}</td>
              <td>
                <ul>
                  {c.examples.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="font-sans text-sm text-muted">
        Akademik = Sarjana; vokasi = Diploma Empat/Sarjana Terapan (D4) dan Diploma Tiga (D3).
      </p>
      <h3>Portofolio</h3>
      <ul>
        {SNBT.portfolio.map((g) => (
          <li key={g}>{g}</li>
        ))}
      </ul>
      <p>Bidangnya sama dengan SNBP: {PORTFOLIO_FIELDS.join(", ")}.</p>

      <h2 id="utbk">Komponen UTBK 2027</h2>
      <p>UTBK 2027 terdiri atas Tes Potensi Skolastik dan Tes Literasi, dengan durasi total {SNBT.utbk.duration}.</p>
      <table>
        <caption className="sr-only">Komponen dan jumlah soal UTBK 2027</caption>
        <thead>
          <tr>
            <th scope="col">Komponen</th>
            <th scope="col">Subtes</th>
            <th scope="col" className="whitespace-nowrap">
              Jumlah soal
            </th>
          </tr>
        </thead>
        <tbody>
          {SNBT.utbk.groups.flatMap((g) =>
            g.items.map((item, i) => (
              <tr key={item.name}>
                {i === 0 ? (
                  <th scope="rowgroup" rowSpan={g.items.length}>
                    {g.name}
                  </th>
                ) : null}
                <td>
                  {item.name}
                  {item.detail ? <span className="block text-sm text-muted">{item.detail}</span> : null}
                </td>
                <td>{item.count}</td>
              </tr>
            )),
          )}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              Total
            </th>
            <td>{SNBT.utbk.groups.flatMap((g) => g.items).reduce((n, i) => n + i.count, 0)}</td>
          </tr>
        </tfoot>
      </table>
      {diff.removed.length > 0 || diff.added.length > 0 ? (
        <p className="rounded-xl border-l-4 border-accent bg-accent-soft p-4 font-sans">
          Latihan dan tryout di {SITE_NAME} belum sepenuhnya mengikuti komposisi ini.
          {diff.removed.length > 0 && diff.added.length > 0 ? (
            <>
              {" "}
              Di 2027, {diff.removed.map((s) => s.name).join(", ")} diganti{" "}
              {diff.added.map((i) => `${i.name} (${i.count} soal)`).join(", ")}.
            </>
          ) : null}
        </p>
      ) : (
        <p className="rounded-xl border-l-4 border-accent bg-accent-soft p-4 font-sans">
          Latihan dan tryout di {SITE_NAME} sudah memakai komposisi ini, termasuk subtes baru Literasi Ilmu Pengetahuan.
          SNPMB belum mengumumkan waktu per subtes, jadi waktunya memakai pembagian tahun sebelumnya.
        </p>
      )}

      <h2 id="kontak">Kontak resmi SNPMB</h2>
      <ul>
        {CONTACTS.map((c) => (
          <li key={c.label}>
            <strong>{c.label}:</strong> {c.href ? <a href={c.href}>{c.value}</a> : c.value}
          </li>
        ))}
      </ul>
      <p>Waspadai informasi hoaks: pastikan informasi pendaftaran berasal dari kanal resmi di atas.</p>
    </div>
  );
}

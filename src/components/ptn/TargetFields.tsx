"use client";

import { PTN_DATA_YEAR, PTN_SOURCE } from "@/config/ptn";
import { formatPercent, prodiLabel, searchOptions, selectivity, type AdmissionPath, type Prodi } from "@/lib/ptn/model";
import { useTarget } from "@/lib/ptn/use-ptn";
import { Combobox } from "./Combobox";

const num = (n: number) => n.toLocaleString("id-ID");

function prodiDetail(p: Prodi): string {
  if (!p.snbt) return "Hanya SNBP";
  const s = selectivity(p.snbt);
  return `Kuota SNBT ${num(p.snbt.quota)}${s === null ? "" : ` · keketatan ${formatPercent(s)}`}`;
}

function PathRow({ name, path }: { name: string; path: AdmissionPath | null }) {
  const s = selectivity(path);
  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-2 pr-3 text-left font-semibold">
        {name}
      </th>
      {path ? (
        <>
          <td className="py-2 pr-3 tabular-nums">{num(path.quota)}</td>
          <td className="py-2 pr-3 tabular-nums">
            {path.last ? `${num(path.last.applicants)} (${path.last.year})` : "Prodi baru"}
          </td>
          <td className="py-2 tabular-nums">{s === null ? "–" : formatPercent(s)}</td>
        </>
      ) : (
        <td colSpan={3} className="py-2 text-muted">
          Tidak dibuka di data {PTN_DATA_YEAR}
        </td>
      )}
    </tr>
  );
}

function ProdiStats({ prodi }: { prodi: Prodi }) {
  return (
    <div className="space-y-2 rounded-xl bg-surface-2 p-4 text-sm">
      <table className="w-full">
        <caption className="mb-1 text-left font-semibold">{prodiLabel(prodi)}</caption>
        <thead className="text-left text-muted">
          <tr>
            <th scope="col" className="py-1 pr-3 font-normal">
              Jalur
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              Kuota {PTN_DATA_YEAR}
            </th>
            <th scope="col" className="py-1 pr-3 font-normal">
              Peminat
            </th>
            <th scope="col" className="py-1 font-normal">
              Keketatan
            </th>
          </tr>
        </thead>
        <tbody>
          <PathRow name="SNBT" path={prodi.snbt} />
          <PathRow name="SNBP" path={prodi.snbp} />
        </tbody>
      </table>
      <p className="text-muted">
        Keketatan = kuota dibagi peminat pada tahun yang sama. Makin kecil, makin ketat. Kuota 2027 bisa berbeda.
      </p>
    </div>
  );
}

function LoadError({ what, retry }: { what: string; retry: () => void }) {
  return (
    <p role="alert" className="text-sm text-bad">
      {what} gagal dimuat.{" "}
      <button type="button" onClick={retry} className="font-semibold underline underline-offset-4">
        Coba lagi
      </button>
    </p>
  );
}

/** Pilihan PTN dan program studi untuk target. Target skor tidak ditentukan di sini: selalu isian pengguna. */
export function TargetFields({
  targetPtn,
  targetProdi,
  onChange,
}: {
  targetPtn: string;
  targetProdi: string;
  onChange: (patch: { targetPtn?: string; targetProdi?: string }) => void;
}) {
  const { list, ptn, prodiList, prodi } = useTarget(targetPtn, targetProdi);

  return (
    <div className="space-y-3">
      <Combobox
        label="PTN tujuan"
        value={ptn?.name ?? targetPtn}
        placeholder={list.data || list.failed ? "Cari nama, singkatan, atau provinsi" : "Memuat daftar PTN…"}
        disabled={!list.data}
        search={(q) =>
          searchOptions(list.data ?? [], q, (p) => [p.name, ...p.aliases, p.city, p.province]).map((p) => ({
            id: String(p.code),
            label: p.name,
            detail: `${p.kind} · ${p.city}, ${p.province}`,
          }))
        }
        onSelect={(code) => {
          const next = list.data?.find((p) => String(p.code) === code);
          // prodi milik PTN lama tidak berlaku di PTN lain
          if (next) onChange({ targetPtn: next.name, ...(next.code !== ptn?.code ? { targetProdi: "" } : {}) });
        }}
        onClear={() => onChange({ targetPtn: "", targetProdi: "" })}
      />
      {list.failed && <LoadError what="Daftar PTN" retry={list.retry} />}
      {list.data && targetPtn && !ptn && (
        <p className="text-sm text-muted">Isian ini tidak ada di daftar. Pilih PTN dari daftar untuk melihat prodinya.</p>
      )}

      <Combobox
        label="Program studi"
        value={prodi ? prodiLabel(prodi) : targetProdi}
        placeholder={ptn ? (prodiList.data || prodiList.failed ? "Cari program studi" : "Memuat prodi…") : "Pilih PTN dulu"}
        disabled={!prodiList.data}
        search={(q) =>
          searchOptions(prodiList.data ?? [], q, (p) => [p.name, p.level]).map((p) => ({
            id: String(p.code),
            label: prodiLabel(p),
            detail: prodiDetail(p),
          }))
        }
        onSelect={(code) => {
          const next = prodiList.data?.find((p) => String(p.code) === code);
          if (next && ptn) onChange({ targetPtn: ptn.name, targetProdi: prodiLabel(next) });
        }}
        onClear={() => onChange({ targetProdi: "" })}
      />
      {prodiList.failed && <LoadError what="Daftar program studi" retry={prodiList.retry} />}
      {prodiList.data && targetProdi && !prodi && (
        <p className="text-sm text-muted">Isian ini tidak ada di daftar prodi {ptn?.name}. Pilih dari daftar untuk melihat datanya.</p>
      )}
      {prodi && <ProdiStats prodi={prodi} />}

      <p className="text-sm text-muted">
        Data {PTN_SOURCE.origin} {PTN_DATA_YEAR}, diolah{" "}
        <a href={PTN_SOURCE.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          {PTN_SOURCE.author}
        </a>
        .
      </p>
    </div>
  );
}

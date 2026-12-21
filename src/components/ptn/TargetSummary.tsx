"use client";

import { PTN_DATA_YEAR } from "@/config/ptn";
import { formatPercent, prodiLabel, selectivity } from "@/lib/ptn/model";
import { useTarget } from "@/lib/ptn/use-ptn";

/** Ringkasan target di Beranda. Teks tersimpan langsung tampil; angka kuota menyusul setelah datanya dimuat. */
export function TargetSummary({ targetPtn, targetProdi, targetScore }: {
  targetPtn: string;
  targetProdi: string;
  targetScore: number | null;
}) {
  const { ptn, prodi } = useTarget(targetPtn, targetProdi, targetPtn !== "");
  const s = selectivity(prodi?.snbt ?? null);
  return (
    <dl className="space-y-1">
      {targetPtn && (
        <div>
          <dt className="sr-only">PTN</dt>
          <dd className="text-lg font-bold">{ptn?.name ?? targetPtn}</dd>
        </div>
      )}
      {targetProdi && (
        <div>
          <dt className="sr-only">Program studi</dt>
          <dd>{prodi ? prodiLabel(prodi) : targetProdi}</dd>
        </div>
      )}
      {prodi?.snbt && (
        <div className="text-sm text-muted">
          <dt className="inline">Kuota SNBT {PTN_DATA_YEAR}: </dt>
          <dd className="inline font-semibold text-ink">{prodi.snbt.quota.toLocaleString("id-ID")}</dd>
        </div>
      )}
      {prodi?.snbt?.last && s !== null && (
        <div className="text-sm text-muted">
          <dt className="inline">Keketatan {prodi.snbt.last.year}: </dt>
          <dd className="inline font-semibold text-ink">{formatPercent(s)}</dd>
        </div>
      )}
      {targetScore !== null && (
        <div className="text-sm text-muted">
          <dt className="inline">Target skor: </dt>
          <dd className="inline font-semibold text-ink">{targetScore}</dd>
        </div>
      )}
    </dl>
  );
}

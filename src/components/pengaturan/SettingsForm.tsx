"use client";

import { useRef, useState } from "react";
import { DEFAULT_UTBK_DATE } from "@/config/site";
import { SUBTESTS, type SubtestId } from "@/config/subtests";
import {
  THEMES,
  defaultProgress,
  exportProgress,
  importProgress,
  localDate,
  updateSettings,
  type Theme,
} from "@/lib/progress/model";
import { getProgress, setProgress, useHydrated, useProgress } from "@/lib/progress/store";

const THEME_LABEL: Record<Theme, string> = { system: "Ikuti sistem", light: "Terang", dark: "Gelap" };

const field = "w-full rounded-lg border-2 border-line bg-surface px-3 py-2 focus:border-brand";

function Section({ title, children, desc }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-line bg-surface p-5">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {desc && <p className="text-sm text-muted">{desc}</p>}
      </div>
      {children}
    </section>
  );
}

export function SettingsForm() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const s = progress.settings;

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-surface-2" aria-label="Memuat pengaturan" />;

  const save = (patch: Parameters<typeof updateSettings>[1]) => {
    const ok = setProgress((p) => updateSettings(p, patch));
    setMessage(ok ? null : { ok: false, text: "Browser menolak menyimpan data. Gunakan ekspor JSON sebagai cadangan." });
  };

  const toggleFocus = (id: SubtestId) => {
    const next = s.focus.includes(id) ? s.focus.filter((x) => x !== id) : [...s.focus, id];
    save({ focus: next });
  };

  const download = () => {
    const blob = new Blob([exportProgress(getProgress())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `belajar-utbk-progres-${localDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ ok: true, text: "File cadangan diunduh." });
  };

  const upload = async (file: File) => {
    const result = importProgress(await file.text());
    if (!result.ok) return setMessage({ ok: false, text: result.error });
    if (!window.confirm("Ganti seluruh progres di browser ini dengan isi file cadangan?")) return;
    setProgress(result.progress);
    setMessage({ ok: true, text: "Progres berhasil dipulihkan dari cadangan." });
  };

  return (
    <div className="max-w-2xl space-y-5">
      {message && (
        <p role="status" className={`rounded-lg p-3 font-semibold ${message.ok ? "bg-ok-soft text-ok" : "bg-bad-soft text-bad"}`}>
          {message.text}
        </p>
      )}

      <Section title="Tanggal UTBK" desc="Jadwal UTBK 2027 belum resmi. Kalau dikosongkan, dipakai perkiraan.">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="utbk-date" className="sr-only">
            Tanggal UTBK
          </label>
          <input
            id="utbk-date"
            type="date"
            value={s.utbkDate ?? ""}
            onChange={(e) => save({ utbkDate: e.target.value || null })}
            className={`${field} w-auto`}
          />
          {s.utbkDate ? (
            <button type="button" onClick={() => save({ utbkDate: null })} className="text-sm text-brand underline underline-offset-4">
              Kembali ke perkiraan
            </button>
          ) : (
            <span className="text-sm text-muted">Sekarang memakai perkiraan {DEFAULT_UTBK_DATE.split("-").reverse().join("/")}.</span>
          )}
        </div>
      </Section>

      <Section title="Subtes fokus" desc="Subtes fokus tampil paling atas dan diprioritaskan di rencana belajar.">
        <fieldset>
          <legend className="sr-only">Subtes fokus</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SUBTESTS.map((x) => (
              <label key={x.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={s.focus.includes(x.id)}
                  onChange={() => toggleFocus(x.id)}
                  className="size-4 accent-[var(--brand)]"
                />
                {x.name}
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="Target">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-semibold">PTN tujuan</span>
            <input className={field} value={s.targetPtn} maxLength={120} onChange={(e) => save({ targetPtn: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-semibold">Program studi</span>
            <input className={field} value={s.targetProdi} maxLength={120} onChange={(e) => save({ targetProdi: e.target.value })} />
          </label>
          <label className="space-y-1">
            <span className="text-sm font-semibold">Target skor</span>
            <input
              className={field}
              type="number"
              min={0}
              max={1000}
              inputMode="numeric"
              value={s.targetScore ?? ""}
              onChange={(e) => {
                const n = e.target.value === "" ? null : Number(e.target.value);
                if (n === null || (Number.isFinite(n) && n >= 0 && n <= 1000)) save({ targetScore: n });
              }}
            />
          </label>
        </div>
      </Section>

      <Section title="Tampilan">
        <fieldset className="flex flex-wrap gap-4">
          <legend className="sr-only">Tema</legend>
          {THEMES.map((t) => (
            <label key={t} className="flex items-center gap-2">
              <input
                type="radio"
                name="tema"
                checked={s.theme === t}
                onChange={() => save({ theme: t })}
                className="size-4 accent-[var(--brand)]"
              />
              {THEME_LABEL[t]}
            </label>
          ))}
        </fieldset>
      </Section>

      <Section
        title="Cadangan progres"
        desc="Progres hanya tersimpan di browser ini. Ekspor secara berkala, lalu impor kalau pindah perangkat atau browser."
      >
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={download} className="rounded-lg bg-brand px-4 py-2 font-semibold text-brand-ink">
            Ekspor JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-lg border border-line px-4 py-2 font-semibold hover:bg-surface-2"
          >
            Impor JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Hapus semua progres, bookmark, dan pengaturan di browser ini?")) {
                setProgress(defaultProgress());
                setMessage({ ok: true, text: "Semua progres dihapus." });
              }
            }}
            className="ml-auto rounded-lg px-4 py-2 font-semibold text-bad hover:bg-bad-soft"
          >
            Hapus semua progres
          </button>
        </div>
      </Section>
    </div>
  );
}

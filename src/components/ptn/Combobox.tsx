"use client";

import { useEffect, useId, useRef, useState } from "react";

export interface ComboOption {
  id: string;
  label: string;
  detail?: string;
}

/**
 * Isian dengan daftar pilihan yang bisa dicari (pola combobox WAI-ARIA). Teks yang diketik hanya untuk mencari:
 * nilai berubah hanya kalau pilihan dipilih, dan isian kembali ke nilai tersimpan saat ditinggalkan.
 */
export function Combobox({
  label,
  value,
  placeholder,
  disabled = false,
  search,
  onSelect,
  onClear,
}: {
  label: string;
  value: string;
  placeholder: string;
  disabled?: boolean;
  search: (query: string) => ComboOption[];
  onSelect: (id: string) => void;
  onClear: () => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const [open, setOpen] = useState(false);
  /** null = belum mengetik, jadi semua pilihan tampil */
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);

  const options = open ? search(query ?? "") : [];

  useEffect(() => {
    if (open) activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    if (open || disabled) return;
    setOpen(true);
    setActive(-1);
  };
  const close = () => {
    setOpen(false);
    setQuery(null);
    setActive(-1);
  };
  const choose = (o: ComboOption) => {
    onSelect(o.id);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      if (options.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i < 0 ? (step > 0 ? 0 : options.length - 1) : (i + step + options.length) % options.length));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      const o = options[active] ?? (options.length === 1 ? options[0] : undefined);
      if (o) choose(o);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  };

  return (
    <div className="space-y-1">
      <label htmlFor={`${id}-input`} className="text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={`${id}-input`}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          placeholder={placeholder}
          value={query ?? value}
          onFocus={(e) => e.target.select()}
          onClick={show}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(e.target.value.trim() ? 0 : -1);
          }}
          onKeyDown={onKeyDown}
          onBlur={close}
          className={`w-full rounded-lg border-2 border-line bg-surface py-2 pl-3 focus:border-brand disabled:cursor-not-allowed disabled:bg-surface-2 ${value ? "pr-11" : "pr-3"}`}
        />
        {value && (
          <button
            type="button"
            aria-label={`Kosongkan ${label}`}
            onClick={() => {
              onClear();
              close();
              inputRef.current?.focus();
            }}
            className="absolute inset-y-0 right-0 w-11 rounded-lg text-xl text-muted hover:text-ink"
          >
            <span aria-hidden="true">×</span>
          </button>
        )}
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          hidden={!open || options.length === 0}
          className="absolute inset-x-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-lg"
        >
          {options.map((o, i) => (
            <li
              key={o.id}
              id={`${id}-${i}`}
              ref={i === active ? activeRef : undefined}
              role="option"
              aria-selected={i === active}
              // tanpa ini isian kehilangan fokus dan daftar tertutup sebelum klik tercatat
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o)}
              className={`cursor-pointer px-3 py-2 ${i === active ? "bg-brand-soft" : "hover:bg-surface-2"}`}
            >
              <span className="block">{o.label}</span>
              {o.detail && <span className="block text-sm text-muted">{o.detail}</span>}
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="text-sm text-muted">
        {open && query?.trim() ? (options.length ? `${options.length} pilihan cocok` : "Tidak ada yang cocok.") : ""}
      </p>
    </div>
  );
}

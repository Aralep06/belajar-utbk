"use client";

import { useCallback, useEffect, useState } from "react";
import { findProdi, findPtn, type Prodi, type PtnInfo } from "./model";

/** Berkas yang sudah dimuat selama tab terbuka; yang gagal dibuang supaya bisa dicoba lagi. */
const loaded = new Map<string, Promise<unknown>>();

function load(url: string): Promise<unknown> {
  let p = loaded.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json();
    });
    p.catch(() => loaded.delete(url));
    loaded.set(url, p);
  }
  return p;
}

function useStaticJson<T>(url: string | null) {
  const [result, setResult] = useState<{ url: string; data?: T; failed?: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!url) return;
    let active = true;
    load(url).then(
      (data) => active && setResult({ url, data: data as T }),
      () => active && setResult({ url, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [url, attempt]);
  const retry = useCallback(() => {
    setResult(null);
    setAttempt((n) => n + 1);
  }, []);
  const current = result?.url === url ? result : null;
  return { data: current?.data, failed: current?.failed ?? false, retry };
}

/** Daftar PTN, prodi PTN yang dipilih, dan data yang cocok dengan target tersimpan. */
export function useTarget(targetPtn: string, targetProdi: string, enabled = true) {
  const list = useStaticJson<PtnInfo[]>(enabled ? "/data/ptn" : null);
  const ptn = list.data && findPtn(list.data, targetPtn);
  const prodiList = useStaticJson<Prodi[]>(ptn ? `/data/ptn/${ptn.code}` : null);
  const prodi = prodiList.data && findProdi(prodiList.data, targetProdi);
  return { list, ptn, prodiList, prodi };
}

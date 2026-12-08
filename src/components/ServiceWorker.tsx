"use client";

import { useEffect } from "react";

/** Mendaftarkan service worker (hanya di build produksi, supaya tidak mengganggu `npm run dev`). */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

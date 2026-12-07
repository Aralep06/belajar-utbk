"use client";

import { useEffect } from "react";
import { useProgress } from "@/lib/progress/store";

/** Menjaga kelas `dark` di <html> tetap sesuai pengaturan dan preferensi sistem. */
export function ThemeSync() {
  const theme = useProgress().settings.theme;
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return null;
}

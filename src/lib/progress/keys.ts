/** Kunci localStorage untuk seluruh progres. Naikkan versinya kalau format berubah tidak kompatibel. */
export const STORAGE_KEY = "belajar-utbk:v1";

/** Dijalankan sebelum halaman tampil supaya mode gelap tidak berkedip. */
export const themeInitScript = `(function(){try{var t=(JSON.parse(localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)})||"{}").settings||{}).theme||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

/** Kunci localStorage untuk sesi ujian yang sedang berjalan (bisa dilanjutkan setelah halaman dimuat ulang). */
export const examKey = (name: string) => `belajar-utbk:sesi:${name}`;

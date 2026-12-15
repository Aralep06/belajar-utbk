/*
 * Service worker sederhana supaya halaman dan soal yang pernah dibuka tetap bisa dipakai saat offline.
 * - Aset /_next/static (nama berisi hash, tidak pernah berubah): cache dulu.
 * - Halaman dan data soal: jaringan dulu, salinan cache hanya dipakai kalau offline,
 *   jadi konten baru setelah deploy langsung terpakai.
 * - Autentikasi, API, dan halaman akun tidak pernah lewat cache (selalu jaringan).
 * Ganti VERSION untuk membuang cache lama.
 */
const VERSION = "v3";
const STATIC = `static-${VERSION}`;
const PAGES = `pages-${VERSION}`;
const NO_CACHE = ["/api", "/akun", "/masuk", "/daftar"];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(STATIC)).put(request, res.clone());
  return res;
}

async function networkFirst(request) {
  try {
    const res = await fetch(request);
    // Respons hasil pengalihan (mis. ke /masuk karena belum memilih mode) tidak disimpan atas nama halaman asal.
    if (res.ok && !res.redirected) (await caches.open(PAGES)).put(request, res.clone());
    return res;
  } catch (err) {
    const hit = await caches.match(request);
    if (hit) return hit;
    if (request.mode === "navigate") {
      const home = await caches.match("/");
      if (home) return home;
    }
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Payload RSC untuk navigasi di klien punya varian per header; biarkan lewat jaringan saja.
  if (request.headers.get("RSC") || url.searchParams.has("_rsc")) return;
  // Jangan pernah menyimpan respons yang bergantung pada sesi.
  if (NO_CACHE.some((p) => url.pathname === p || url.pathname.startsWith(p + "/"))) return;
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(networkFirst(request));
  }
});

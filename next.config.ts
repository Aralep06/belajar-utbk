import type { NextConfig } from "next";

const NO_STORE = [{ key: "Cache-Control", value: "private, no-store, max-age=0" }];

const nextConfig: NextConfig = {
  // Halaman yang bergantung pada sesi tidak boleh di-cache publik (CDN, proxy, atau browser).
  async headers() {
    return ["/akun", "/akun/:path*", "/masuk", "/daftar", "/api/auth/:path*"].map((source) => ({
      source,
      headers: NO_STORE,
    }));
  },
};

export default nextConfig;

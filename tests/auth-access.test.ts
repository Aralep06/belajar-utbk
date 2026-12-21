import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { accessLevel, canAccess } from "@/auth/access";

describe("aturan akses halaman", () => {
  it.each([
    ["/masuk", "public"],
    ["/daftar", "public"],
    ["/tentang", "public"],
    ["/informasi", "public"],
    ["/privasi", "public"],
    ["/ketentuan", "public"],
    ["/akun", "account"],
    ["/akun/apa-saja", "account"],
    ["/", "learn"],
    ["/subtes/pu", "learn"],
    ["/tryout/paket-01/hasil", "learn"],
    ["/pengaturan", "learn"],
    // awalan yang mirip tidak ikut publik/akun
    ["/masukan", "learn"],
    ["/akunting", "learn"],
  ])("%s → %s", (p, level) => {
    expect(accessLevel(p)).toBe(level);
  });

  const viewer = (guest: boolean, session: boolean) => {
    const hasSession = vi.fn(async () => session);
    return { guest, hasSession };
  };

  it("halaman publik terbuka tanpa memeriksa sesi", async () => {
    const v = viewer(false, false);
    expect(await canAccess("/masuk", v)).toBe(true);
    expect(v.hasSession).not.toHaveBeenCalled();
  });

  it("halaman belajar: tamu atau pengguna yang masuk", async () => {
    const guest = viewer(true, false);
    expect(await canAccess("/tryout", guest)).toBe(true);
    expect(guest.hasSession).not.toHaveBeenCalled();
    expect(await canAccess("/tryout", viewer(false, true))).toBe(true);
    expect(await canAccess("/tryout", viewer(false, false))).toBe(false);
  });

  it("halaman akun: cookie tamu tidak cukup", async () => {
    expect(await canAccess("/akun", viewer(true, false))).toBe(false);
    expect(await canAccess("/akun", viewer(true, true))).toBe(true);
    expect(await canAccess("/akun", viewer(false, false))).toBe(false);
  });
});

describe("matcher middleware", () => {
  // Next membaca matcher secara statis, jadi polanya diambil dari file middleware.
  const src = readFileSync(path.resolve(import.meta.dirname, "../src/middleware.ts"), "utf8");
  const literal = src.match(/matcher:\s*\[\s*"([^"]+)"/)?.[1];
  const pattern = new RegExp(`^${literal!.replace(/\\\\/g, "\\")}$`);

  it.each(["/", "/akun", "/subtes/pu", "/masuk", "/tryout/paket-01"])("menjalankan middleware untuk %s", (p) => {
    expect(pattern.test(p)).toBe(true);
  });

  it.each([
    "/api/auth/get-session",
    "/api/progres",
    "/data/soal/pu",
    "/_next/static/chunk.js",
    "/icons/icon-192.png",
    "/favicon.ico",
    "/manifest.webmanifest",
    "/sw.js",
  ])("melewati %s", (p) => {
    expect(pattern.test(p)).toBe(false);
  });
});

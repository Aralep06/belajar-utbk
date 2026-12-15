import { describe, expect, it } from "vitest";
import { safeNext, signInHref } from "@/auth/redirect";
import { authErrorMessage, MSG } from "@/auth/errors";

describe("safeNext", () => {
  it("menerima path internal beserta query dan hash", () => {
    expect(safeNext("/tryout")).toBe("/tryout");
    expect(safeNext("/subtes/pu?tab=soal#x")).toBe("/subtes/pu?tab=soal#x");
    expect(safeNext(["/rencana", "/akun"])).toBe("/rencana");
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "evil.com",
    "/\tevil",
    "/masuk",
    "/daftar?next=/x",
    "/api/auth/sign-out",
    "",
  ])("menolak %j", (v) => {
    expect(safeNext(v)).toBe("/");
  });

  it("menolak undefined dan teks terlalu panjang", () => {
    expect(safeNext(undefined)).toBe("/");
    expect(safeNext("/" + "a".repeat(600))).toBe("/");
  });

  it("signInHref menyertakan next hanya kalau aman", () => {
    expect(signInHref("/akun")).toBe("/masuk?next=%2Fakun");
    expect(signInHref("/")).toBe("/masuk");
    expect(signInHref("//evil.com")).toBe("/masuk");
  });
});

describe("authErrorMessage", () => {
  it("memakai pesan umum untuk email/password salah", () => {
    expect(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBe(MSG.invalidCredentials);
  });
  it("menyarankan Google untuk email yang sudah terdaftar", () => {
    expect(authErrorMessage({ code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", status: 422 })).toBe(MSG.emailTaken);
  });
  it("menyebut waktu tunggu saat rate limit", () => {
    expect(authErrorMessage({ status: 429 }, 42)).toContain("42 detik");
  });
});

describe("oauthErrorMessage", () => {
  it("memberi pesan ramah untuk batal dan akun belum ditautkan", async () => {
    const { oauthErrorMessage } = await import("@/auth/oauth-errors");
    expect(oauthErrorMessage("access_denied")).toContain("dibatalkan");
    expect(oauthErrorMessage("account_not_linked")).toContain("tautkan Google di halaman Akun");
    expect(oauthErrorMessage(["email_does_not_match"])).toContain("email lain");
  });
  it("tidak menampilkan kode mentah yang tidak dikenal", async () => {
    const { oauthErrorMessage, OAUTH_GENERIC } = await import("@/auth/oauth-errors");
    expect(oauthErrorMessage("<script>")).toBe(OAUTH_GENERIC);
    expect(oauthErrorMessage(undefined)).toBeNull();
  });
});

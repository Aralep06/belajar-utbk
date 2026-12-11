import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/auth/schemas";

describe("skema input autentikasi", () => {
  it("menerima pendaftaran valid dan menormalkan email", () => {
    const r = signUpSchema.safeParse({
      name: " Rani ",
      email: " Rani@Example.COM ",
      password: "rahasia123",
      confirmPassword: "rahasia123",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.email).toBe("rani@example.com");
      expect(r.data.name).toBe("Rani");
    }
  });

  it("menolak password pendek, email salah, dan konfirmasi berbeda", () => {
    const r = signUpSchema.safeParse({ name: "A", email: "bukan-email", password: "1234567", confirmPassword: "x" });
    expect(r.success).toBe(false);
    const paths = r.success ? [] : r.error.issues.map((i) => i.path.join("."));
    expect(paths).toEqual(expect.arrayContaining(["email", "password"]));
    const beda = signUpSchema.safeParse({ name: "A", email: "a@b.co", password: "12345678", confirmPassword: "87654321" });
    expect(beda.success).toBe(false);
    expect(beda.success ? null : beda.error.issues[0].path).toEqual(["confirmPassword"]);
  });

  it("masuk butuh email dan password", () => {
    expect(signInSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
    expect(signInSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});

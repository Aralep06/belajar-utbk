import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateContent } from "@/lib/content/validate";

describe("konten di repositori", () => {
  it("lolos validasi tanpa error", () => {
    const r = validateContent(path.resolve("content"));
    expect(r.errors).toEqual([]);
  });
});

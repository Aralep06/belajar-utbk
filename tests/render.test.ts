import { describe, expect, it } from "vitest";
import { markdownToHtml, renderQuestion } from "@/lib/content/render";
import type { Question } from "@/lib/schema";

describe("render Markdown saat build", () => {
  it("merender paragraf, tabel, dan rumus KaTeX", () => {
    const html = markdownToHtml("Nilai $x^2$ adalah:\n\n| a | b |\n|---|---|\n| 1 | 2 |");
    expect(html).toContain("<p>");
    expect(html).toContain("<table>");
    expect(html).toContain('class="katex"');
  });

  it("mode sebaris tidak membungkus dengan paragraf", () => {
    expect(markdownToHtml("**Rp1.500**", { inline: true })).toBe("<strong>Rp1.500</strong>");
  });

  it("membuang HTML mentah", () => {
    expect(markdownToHtml('halo <script>alert(1)</script><img src=x onerror="y">')).not.toMatch(/<script|<img/);
  });

  it("merender semua bagian soal tanpa mengubah kunci", () => {
    const q: Question = {
      id: "pk-uji-001",
      subtest: "pk",
      topic: "bilangan",
      difficulty: 1,
      type: "mcq",
      prompt: "Hitung $\\frac12$.",
      options: [
        { key: "A", text: "$0{,}5$" },
        { key: "B", text: "*dua*" },
      ],
      answer: "A",
      explanation: "Langkah **1**.",
      whyWrong: { B: "Salah *baca*." },
    };
    const r = renderQuestion(q);
    expect(r.answer).toBe("A");
    expect(r.options?.map((o) => o.key)).toEqual(["A", "B"]);
    expect(r.options?.[1].text).toBe("<em>dua</em>");
    expect(r.whyWrong?.B).toBe("Salah <em>baca</em>.");
    expect(r.prompt).toContain("katex");
    expect(r.explanation).toBe("<p>Langkah <strong>1</strong>.</p>");
  });
});

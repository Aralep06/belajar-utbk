import { describe, expect, it } from "vitest";
import {
  SUBTESTS,
  SUBTEST_IDS,
  formatMinutes,
  secondsPerQuestion,
  subtestLabel,
  totalMinutes,
  totalQuestions,
} from "@/config/subtests";

describe("konfigurasi subtes", () => {
  it("memuat 7 subtes UTBK 2027 dengan total 160 soal dan 195 menit", () => {
    expect(SUBTESTS.map((s) => s.id)).toEqual([...SUBTEST_IDS]);
    expect(totalQuestions()).toBe(160);
    expect(totalMinutes()).toBe(195);
  });

  it("jumlah soal dan waktu sub-bagian sama dengan subtesnya", () => {
    for (const s of SUBTESTS) {
      if (!s.sections) continue;
      expect(s.sections.reduce((n, x) => n + x.questions, 0)).toBe(s.questions);
      expect(s.sections.reduce((n, x) => n + x.minutes, 0)).toBe(s.minutes);
    }
    expect(SUBTESTS[0].sections?.map((x) => x.id)).toEqual(["induktif", "deduktif", "kuantitatif"]);
  });

  it("slug topik unik per subtes, ada fundamental dan materi, dan section PU valid", () => {
    for (const s of SUBTESTS) {
      const slugs = s.topics.map((t) => t.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      expect(s.topics.some((t) => t.kind === "fundamental")).toBe(true);
      expect(s.topics.some((t) => t.kind === "materi")).toBe(true);
      if (s.sections) {
        const ids = s.sections.map((x) => x.id);
        for (const t of s.topics) expect(ids).toContain(t.section);
        for (const id of ids) expect(s.topics.some((t) => t.kind === "materi" && t.section === id)).toBe(true);
      }
    }
  });

  it("menghitung detik per soal dari konfigurasi", () => {
    const lip = SUBTESTS.find((s) => s.id === "lip")!;
    expect(secondsPerQuestion(lip)).toBe(85);
    expect(secondsPerQuestion(SUBTESTS[0])).toBe(60);
    expect(formatMinutes(42.5)).toBe("42,5 menit");
  });
});

describe("format UTBK 2027", () => {
  it("Literasi Ilmu Pengetahuan menggantikan Literasi dalam Bahasa Indonesia", () => {
    const ids = SUBTESTS.map((s) => s.id);
    expect(ids).toContain("lip");
    expect(ids).not.toContain("lbi");
    const lip = SUBTESTS.find((s) => s.id === "lip")!;
    expect(lip.name).toBe("Literasi Ilmu Pengetahuan");
    expect(lip.questions).toBe(30);
    expect(lip.group).toBe("Literasi");
  });

  it("hasil lama yang memuat LBI tetap diberi nama yang terbaca", () => {
    expect(subtestLabel("lbi")).toBe("Literasi dalam Bahasa Indonesia (format 2026)");
    expect(subtestLabel("lbi", true)).toBe("LBI");
    expect(subtestLabel("lip", true)).toBe("LIP");
    expect(subtestLabel("xx")).toBe("xx");
  });
});

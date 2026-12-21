import { SNBT, UTBK_START_DATE } from "@/config/snpmb-2027";
import { describe, expect, it } from "vitest";
import {
  MAX_TRYOUT_HISTORY,
  addTryoutResult,
  setDiagnostic,
  computeStreak,
  daysUntil,
  defaultProgress,
  exportProgress,
  importProgress,
  normalizeStored,
  recordAttempt,
  setTopicRead,
  toggleBookmark,
  updateSettings,
} from "@/lib/progress/model";
import { mistakeIds, subtestStats, topicStats, weakestTopics, type QuestionRef } from "@/lib/progress/stats";

const at = (y: number, m: number, d: number, h = 10) => new Date(y, m - 1, d, h);
const ok = { answered: true, correct: true, partsCorrect: 1, partsTotal: 1 };
const bad = { answered: true, correct: false, partsCorrect: 0, partsTotal: 1 };

describe("model progres", () => {
  it("mencatat jawaban dan hari aktif tanpa mengubah objek lama", () => {
    const p0 = defaultProgress();
    const p1 = recordAttempt(p0, "q1", bad, "topik", at(2026, 12, 7), 4000);
    const p2 = recordAttempt(p1, "q1", ok, "topik", at(2026, 12, 7, 20));
    expect(p0.attempts).toEqual({});
    expect(p2.attempts.q1.map((a) => a.correct)).toEqual([false, true]);
    expect(p2.attempts.q1[0].timeMs).toBe(4000);
    expect(p2.activeDays).toEqual(["2026-12-07"]);
  });

  it("menandai topik dibaca dan bookmark bolak-balik", () => {
    let p = setTopicRead(defaultProgress(), "pu", "silogisme", true, at(2026, 12, 7));
    expect(p.topicsRead["pu/silogisme"]).toBe("2026-12-07");
    p = setTopicRead(p, "pu", "silogisme", false, at(2026, 12, 8));
    expect(p.topicsRead).toEqual({});
    p = toggleBookmark(toggleBookmark(p, "a"), "b");
    expect(p.bookmarks).toEqual(["a", "b"]);
    expect(toggleBookmark(p, "a").bookmarks).toEqual(["b"]);
  });

  it("menghitung streak, termasuk saat hari ini belum belajar dan lintas bulan", () => {
    const days = ["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"];
    expect(computeStreak(days, at(2026, 12, 2))).toBe(4);
    expect(computeStreak(days, at(2026, 12, 3))).toBe(4);
    expect(computeStreak(days, at(2026, 12, 4))).toBe(0);
    expect(computeStreak([], at(2026, 12, 4))).toBe(0);
  });

  it("hitung mundur memakai tanggal mulai UTBK resmi yang sama dengan halaman Informasi", () => {
    const [y, m, d] = UTBK_START_DATE.split("-").map(Number);
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const held = SNBT.dates.find((r) => r.label === "Pelaksanaan UTBK");
    expect(held?.date.startsWith(`${d}`)).toBe(true);
    expect(held?.date).toContain(`${months[m - 1]} ${y}`);
    expect(daysUntil("2027-04-20", at(2026, 12, 7, 23))).toBe(134);
    expect(daysUntil("2026-12-07", at(2026, 12, 7))).toBe(0);
  });

  it("ekspor lalu impor menghasilkan data yang sama; data rusak ditolak", () => {
    const p = recordAttempt(updateSettings(defaultProgress(), { targetPtn: "UGM" }), "q", ok, "topik", at(2026, 12, 7));
    const r = importProgress(exportProgress(p));
    expect(r).toEqual({ ok: true, progress: p });
    expect(importProgress("bukan json").ok).toBe(false);
    expect(importProgress(JSON.stringify({ version: 1 })).ok).toBe(false);
    expect(importProgress(JSON.stringify({ ...p, settings: { ...p.settings, focus: 5 } })).ok).toBe(false);
  });

  it("subtes fokus yang sudah tidak ada (LBI sebelum format 2027) dibuang tanpa menolak progres", () => {
    const p = updateSettings(defaultProgress(), { focus: ["pu", "lbe"] });
    const r = importProgress(JSON.stringify({ ...p, settings: { ...p.settings, focus: ["pu", "lbi", "lbe"] } }));
    expect(r.ok && r.progress.settings.focus).toEqual(["pu", "lbe"]);
  });

  it("melengkapi data tersimpan yang kurang dan membuang data rusak", () => {
    expect(normalizeStored(null)).toEqual(defaultProgress());
    expect(normalizeStored({ version: 1, settings: { targetPtn: "ITB" } }).settings.targetPtn).toBe("ITB");
    expect(normalizeStored({ version: 1, attempts: "rusak" })).toEqual(defaultProgress());
  });
});

describe("statistik progres", () => {
  const qs: QuestionRef[] = [
    { id: "a1", subtest: "pu", topic: "a" },
    { id: "a2", subtest: "pu", topic: "a" },
    { id: "a3", subtest: "pu", topic: "a" },
    { id: "b1", subtest: "pu", topic: "b" },
    { id: "b2", subtest: "pu", topic: "b" },
    { id: "b3", subtest: "pu", topic: "b" },
  ];
  const d = at(2026, 12, 7);
  let p = defaultProgress();
  p = recordAttempt(p, "a1", bad, "topik", d);
  p = recordAttempt(p, "a1", ok, "topik", d);
  p = recordAttempt(p, "a2", bad, "topik", d);
  p = recordAttempt(p, "a3", bad, "topik", d);
  p = recordAttempt(p, "b1", ok, "topik", d);
  p = recordAttempt(p, "b2", ok, "topik", d);
  p = recordAttempt(p, "b3", bad, "topik", d);
  p = setTopicRead(p, "pu", "a", true, d);

  it("menghitung progres topik dari materi dibaca dan soal yang dikuasai", () => {
    expect(topicStats(p, "pu", "a", qs)).toEqual({
      total: 3,
      attempted: 3,
      mastered: 1,
      accuracy: 1 / 3,
      read: true,
      percent: 50,
    });
    const s = subtestStats(p, "pu", ["a", "b"], qs);
    expect(s).toMatchObject({ topics: 2, topicsRead: 1, total: 6, mastered: 3, attempted: 6 });
    expect(s.percent).toBe(50);
  });

  it("mengurutkan topik terlemah dari akurasi terendah", () => {
    const w = weakestTopics(p, [{ subtest: "pu", slug: "a" }, { subtest: "pu", slug: "b" }], qs);
    expect(w.map((x) => x.slug)).toEqual(["a", "b"]);
    expect(weakestTopics(p, [{ subtest: "pu", slug: "a" }], qs, 3, 4)).toEqual([]);
  });
});

describe("riwayat tryout, diagnostik, dan bank kesalahan", () => {
  const result = (runId: string) => ({
    runId,
    paket: "paket-01",
    startedAt: "2026-12-08T01:00:00.000Z",
    finishedAt: "2026-12-08T04:15:00.000Z",
    outcomes: [
      { id: "q1", subtest: "pu", topic: "silogisme", difficulty: 2 as const, answered: true, correct: false, partsCorrect: 0, partsTotal: 1, timeMs: 5000 },
    ],
    responses: { q1: { type: "mcq" as const, value: "A" } },
    doubtful: [],
  });

  it("menyimpan hasil tryout tanpa duplikat dan membatasi panjang riwayat", () => {
    let p = defaultProgress();
    for (let i = 0; i < MAX_TRYOUT_HISTORY + 3; i++) p = addTryoutResult(p, result(`r${i}`));
    p = addTryoutResult(p, result(`r${MAX_TRYOUT_HISTORY + 2}`));
    expect(p.tryouts).toHaveLength(MAX_TRYOUT_HISTORY);
    expect(p.tryouts.at(-1)!.runId).toBe(`r${MAX_TRYOUT_HISTORY + 2}`);
  });

  it("entri riwayat yang rusak dibuang tanpa menghapus progres lain", () => {
    const p = addTryoutResult(setDiagnostic(defaultProgress(), "pu", { at: "x", weak: ["kuantor"], strong: [] }), result("ok"));
    const stored = JSON.parse(exportProgress(toggleBookmark(p, "q9")));
    stored.tryouts.push({ runId: 5 });
    stored.diagnostics.pk = { weak: "rusak" };
    const n = normalizeStored(stored);
    expect(n.tryouts.map((t) => t.runId)).toEqual(["ok"]);
    expect(Object.keys(n.diagnostics)).toEqual(["pu"]);
    expect(n.bookmarks).toEqual(["q9"]);
  });

  it("progres lama tanpa field diagnostik tetap terbaca", () => {
    const old = { ...defaultProgress(), tryouts: [] } as Record<string, unknown>;
    delete old.diagnostics;
    expect(normalizeStored(old).diagnostics).toEqual({});
  });

  it("bank kesalahan memisahkan soal yang masih salah dan yang sudah diperbaiki", () => {
    let p = defaultProgress();
    p = recordAttempt(p, "a", bad, "topik", at(2026, 12, 1));
    p = recordAttempt(p, "a", ok, "ulang", at(2026, 12, 2));
    p = recordAttempt(p, "b", bad, "tryout", at(2026, 12, 3));
    p = recordAttempt(p, "c", ok, "topik", at(2026, 12, 3));
    p = recordAttempt(p, "d", { answered: false, correct: false, partsCorrect: 0, partsTotal: 1 }, "tryout", at(2026, 12, 4));
    expect(mistakeIds(p, true)).toEqual(["b"]);
    expect(mistakeIds(p, false)).toEqual(["b", "a"]);
  });
});

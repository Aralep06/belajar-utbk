import { describe, expect, it } from "vitest";
import {
  EPOCH,
  MAX_TRYOUT_HISTORY,
  addTryoutResult,
  defaultProgress,
  hasProgress,
  importProgress,
  legacyAttemptId,
  mergeProgress,
  migrateV1,
  normalizeStored,
  recordAttempt,
  setDiagnostic,
  toggleBookmark,
  updateSettings,
  type TryoutResult,
} from "@/lib/progress/model";
import { isScope, progressKey, userScope } from "@/lib/progress/keys";

const at = (d: number, h = 10) => new Date(2026, 11, d, h);
const ok = { answered: true, correct: true, partsCorrect: 1, partsTotal: 1 };

const v1 = {
  version: 1,
  settings: {
    utbkDate: null,
    focus: ["pu", "lbe"],
    targetPtn: "UGM",
    targetProdi: "",
    targetScore: null,
    theme: "dark",
  },
  attempts: {
    q1: [
      { at: "2026-12-01T03:00:00.000Z", mode: "topik", answered: true, correct: false, partsCorrect: 0, partsTotal: 1 },
      { at: "2026-12-02T03:00:00.000Z", mode: "ulang", answered: true, correct: true, partsCorrect: 1, partsTotal: 1 },
    ],
  },
  topicsRead: { "pu/silogisme": "2026-12-01" },
  bookmarks: ["q1"],
  activeDays: ["2026-12-01", "2026-12-02"],
  tryouts: [],
  diagnostics: {},
};

const tryout = (runId: string, finishedAt: string): TryoutResult => ({
  runId,
  paket: "paket-01",
  startedAt: finishedAt,
  finishedAt,
  outcomes: [],
  responses: {},
  doubtful: [],
});

describe("progres versi 2", () => {
  it("memigrasikan data versi 1 tanpa kehilangan isi, dengan ID attempt stabil", () => {
    const p = normalizeStored(v1);
    expect(p.version).toBe(2);
    expect(p.attempts.q1.map((a) => a.id)).toEqual([
      legacyAttemptId("q1", "2026-12-01T03:00:00.000Z", 0),
      legacyAttemptId("q1", "2026-12-02T03:00:00.000Z", 1),
    ]);
    expect(p.settings.targetPtn).toBe("UGM");
    expect(p.settings.theme).toBe("dark");
    expect(p.settings.updatedAt).not.toBe(EPOCH);
    expect(p.bookmarks).toEqual(["q1"]);
    expect(normalizeStored(v1).attempts.q1[0].id).toBe(p.attempts.q1[0].id);
  });

  it("pengaturan bawaan versi 1 tidak dianggap diubah", () => {
    const { updatedAt: _u, ...plain } = defaultProgress().settings;
    void _u;
    const m = migrateV1({ ...v1, settings: plain }) as {
      settings: { updatedAt: string };
    };
    expect(m.settings.updatedAt).toBe(EPOCH);
  });

  it("impor cadangan versi 1 tetap diterima", () => {
    const r = importProgress(JSON.stringify(v1));
    expect(r.ok).toBe(true);
  });

  it("attempt baru punya ID unik dan pengaturan mencatat updatedAt", () => {
    let p = recordAttempt(defaultProgress(), "q", ok, "topik", at(3));
    p = recordAttempt(p, "q", ok, "topik", at(3));
    const [a, b] = p.attempts.q;
    expect(a.id).not.toBe(b.id);
    expect(a.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(updateSettings(p, { targetPtn: "ITB" }, at(4)).settings.updatedAt).toBe(at(4).toISOString());
  });

  it("hasProgress membedakan progres kosong", () => {
    expect(hasProgress(defaultProgress())).toBe(false);
    expect(hasProgress(toggleBookmark(defaultProgress(), "x"))).toBe(true);
    expect(hasProgress(updateSettings(defaultProgress(), { theme: "dark" }))).toBe(true);
  });
});

describe("mergeProgress", () => {
  it("menggabungkan tanpa duplikat dan memilih pengaturan terbaru", () => {
    const shared = recordAttempt(defaultProgress(), "q1", ok, "topik", at(1));
    let account = recordAttempt(shared, "q2", ok, "topik", at(2));
    account = updateSettings(account, { targetPtn: "UI" }, at(2));
    account = addTryoutResult(account, tryout("r1", "2026-12-02T00:00:00.000Z"));
    account = setDiagnostic(account, "pu", { at: "2026-12-05T00:00:00.000Z", weak: ["a"], strong: [] });
    let guest = recordAttempt(shared, "q1", ok, "ulang", at(3));
    guest = updateSettings(guest, { targetPtn: "ITB" }, at(4));
    guest = toggleBookmark(guest, "q9");
    guest = addTryoutResult(guest, tryout("r1", "2026-12-02T00:00:00.000Z"));
    guest = addTryoutResult(guest, tryout("r2", "2026-12-03T00:00:00.000Z"));
    guest = setDiagnostic(guest, "pu", { at: "2026-12-01T00:00:00.000Z", weak: [], strong: ["a"] });

    const m = mergeProgress(account, guest);
    expect(m.attempts.q1).toHaveLength(2); // attempt bersama tidak tercatat dua kali
    expect(m.attempts.q2).toHaveLength(1);
    expect(m.tryouts.map((t) => t.runId)).toEqual(["r1", "r2"]);
    expect(m.bookmarks).toEqual(["q9"]);
    expect(m.settings.targetPtn).toBe("ITB");
    expect(m.diagnostics.pu.weak).toEqual(["a"]); // diagnostik akun lebih baru
    expect(mergeProgress(m, guest)).toEqual(m); // idempoten
  });

  it("tetap membatasi riwayat tryout", () => {
    let a = defaultProgress();
    let b = defaultProgress();
    for (let i = 0; i < MAX_TRYOUT_HISTORY; i++) {
      a = addTryoutResult(a, tryout(`a${i}`, `2026-11-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`));
      b = addTryoutResult(b, tryout(`b${i}`, `2026-12-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`));
    }
    const m = mergeProgress(a, b);
    expect(m.tryouts).toHaveLength(MAX_TRYOUT_HISTORY);
    expect(m.tryouts[0].runId).toBe("b0");
  });
});

describe("mergeProgress: kasus tambahan", () => {
  it("menggabung dengan progres kosong tidak mengubah isi", () => {
    let p = recordAttempt(defaultProgress(), "q1", ok, "topik", at(1));
    p = toggleBookmark(updateSettings(p, { targetPtn: "UI" }, at(1)), "q1");
    expect(mergeProgress(p, defaultProgress())).toEqual(p);
    expect(mergeProgress(defaultProgress(), p)).toEqual(p);
  });

  it("isi attempt, tryout, bookmark, dan hari aktif sama apa pun urutannya", () => {
    let a = recordAttempt(defaultProgress(), "q1", ok, "topik", at(1));
    a = toggleBookmark(addTryoutResult(a, tryout("r1", "2026-12-01T00:00:00.000Z")), "q1");
    let b = recordAttempt(defaultProgress(), "q1", ok, "ulang", at(2));
    b = toggleBookmark(addTryoutResult(b, tryout("r2", "2026-12-02T00:00:00.000Z")), "q2");
    const ab = mergeProgress(a, b);
    const ba = mergeProgress(b, a);
    expect(ab.attempts).toEqual(ba.attempts);
    expect(ab.tryouts).toEqual(ba.tryouts);
    expect([...ab.bookmarks].sort()).toEqual([...ba.bookmarks].sort());
    expect(ab.activeDays).toEqual(ba.activeDays);
    expect(ab.attempts.q1.map((x) => x.mode)).toEqual(["topik", "ulang"]); // urut waktu
  });

  it("pengaturan yang belum pernah diubah tidak menimpa pengaturan akun", () => {
    const account = updateSettings(defaultProgress(), { targetPtn: "UNAIR" }, at(1));
    const guest = recordAttempt(defaultProgress(), "q1", ok, "topik", at(5));
    expect(guest.settings.updatedAt).toBe(EPOCH);
    expect(mergeProgress(account, guest).settings.targetPtn).toBe("UNAIR");
  });

  it("menggabung data tamu hasil migrasi v1 dua kali tetap tanpa duplikat", () => {
    const guest = normalizeStored(v1);
    const account = recordAttempt(defaultProgress(), "q2", ok, "topik", at(3));
    const once = mergeProgress(account, guest);
    expect(mergeProgress(once, normalizeStored(v1))).toEqual(once);
    expect(once.attempts.q1).toHaveLength(2);
  });
});

describe("kunci penyimpanan per mode", () => {
  it("memisahkan tamu dan akun", () => {
    expect(progressKey("guest")).toBe("belajar-utbk:progress:guest");
    expect(progressKey(userScope("abc"))).toBe("belajar-utbk:progress:user:abc");
    expect(isScope("user:abc_DEF-1")).toBe(true);
    expect(isScope("user:")).toBe(false);
    expect(isScope("admin")).toBe(false);
  });
});

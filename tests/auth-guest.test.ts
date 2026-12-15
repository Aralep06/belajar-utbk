import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GUEST_COOKIE, GUEST_MAX_AGE, hasGuestCookie, isGuestValue } from "@/auth/guest";
import { LEGACY_STORAGE_KEY, SCOPE_KEY, progressKey } from "@/lib/progress/keys";

describe("helper mode tamu", () => {
  it("cookie berlaku satu tahun", () => {
    expect(GUEST_COOKIE).toBe("belajar_mode");
    expect(GUEST_MAX_AGE).toBe(31_536_000);
  });

  it("hanya nilai guest yang dianggap tamu", () => {
    expect(isGuestValue("guest")).toBe(true);
    expect(isGuestValue("Guest")).toBe(false);
    expect(isGuestValue("")).toBe(false);
    expect(isGuestValue(undefined)).toBe(false);
  });

  it.each([
    ["belajar_mode=guest", true],
    ["a=1; belajar_mode=guest; b=2", true],
    ["a=1;belajar_mode=guest", true],
    ["belajar_mode=user", false],
    ["xbelajar_mode=guest", false],
    ["belajar_mode_lama=guest", false],
    ["", false],
  ])("hasGuestCookie(%j) = %s", (cookie, expected) => {
    expect(hasGuestCookie(cookie)).toBe(expected);
  });
});

/** localStorage tiruan secukupnya untuk store.ts. */
function fakeStorage(initial: Record<string, string> = {}, opts: { failWrites?: boolean } = {}): Storage {
  const data = new Map(Object.entries(initial));
  return {
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      if (opts.failWrites) throw new Error("QuotaExceededError");
      data.set(k, String(v));
    },
    removeItem: (k) => void data.delete(k),
    clear: () => data.clear(),
  };
}

const legacy = {
  version: 1,
  settings: { utbkDate: null, focus: ["pu"], targetPtn: "UGM", targetProdi: "", targetScore: null, theme: "dark" },
  attempts: {
    q1: [{ at: "2026-12-01T03:00:00.000Z", mode: "topik", answered: true, correct: true, partsCorrect: 1, partsTotal: 1 }],
  },
  topicsRead: {},
  bookmarks: ["q1"],
  activeDays: ["2026-12-01"],
  tryouts: [],
  diagnostics: {},
};

describe("pemindahan data lokal lama ke mode tamu", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  async function loadStore(ls: Storage) {
    vi.stubGlobal("window", { localStorage: ls });
    return import("@/lib/progress/store");
  }

  it("menyalin data v1 ke kunci tamu lalu menghapus kunci lama", async () => {
    const ls = fakeStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(legacy) });
    const store = await loadStore(ls);
    expect(store.getScope()).toBe("guest");
    expect(ls.getItem(LEGACY_STORAGE_KEY)).toBeNull();
    const p = store.getProgress();
    expect(p.bookmarks).toEqual(["q1"]);
    expect(p.attempts.q1).toHaveLength(1);
    expect(p.settings.targetPtn).toBe("UGM");
  });

  it("tidak menimpa data tamu yang sudah ada", async () => {
    const guest = JSON.stringify({ ...legacy, version: 2, bookmarks: ["q7"], attempts: {} });
    const ls = fakeStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(legacy), [progressKey("guest")]: guest });
    const store = await loadStore(ls);
    expect(store.getProgress().bookmarks).toEqual(["q7"]);
  });

  it("data lama tetap ada kalau penyimpanan gagal", async () => {
    const ls = fakeStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(legacy) }, { failWrites: true });
    const store = await loadStore(ls);
    expect(store.getScope()).toBe("guest");
    expect(ls.getItem(LEGACY_STORAGE_KEY)).not.toBeNull();
  });

  it("memakai mode yang tersimpan dan memisahkan data per mode", async () => {
    const ls = fakeStorage({ [SCOPE_KEY]: "user:abc" });
    const store = await loadStore(ls);
    expect(store.getScope()).toBe("user:abc");
    store.setProgress((p) => ({ ...p, bookmarks: ["akun"] }));
    store.setScope("guest");
    expect(store.getProgress().bookmarks).toEqual([]);
    expect(store.readProgressOf("user:abc").bookmarks).toEqual(["akun"]);
    store.clearScopeData("user:abc");
    expect(ls.getItem(progressKey("user:abc"))).toBeNull();
  });

  it("mode tersimpan yang tidak valid jatuh ke tamu", async () => {
    const store = await loadStore(fakeStorage({ [SCOPE_KEY]: "admin" }));
    expect(store.getScope()).toBe("guest");
  });
});

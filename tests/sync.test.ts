import { describe, expect, it } from "vitest";
import {
  addTryoutResult,
  defaultProgress,
  recordAttempt,
  setDiagnostic,
  setTopicRead,
  toggleBookmark,
  updateSettings,
  type Progress,
  type TryoutResult,
} from "@/lib/progress/model";
import {
  SYNC_LIMITS,
  afterPush,
  applyServer,
  computePush,
  emptySyncState,
  mergeMisc,
  pushPayloadSchema,
  type ServerSnapshot,
  type SyncState,
} from "@/lib/progress/sync-model";

const at = (d: number, h = 10) => new Date(2026, 11, d, h);
const ok = { answered: true, correct: true, partsCorrect: 1, partsTotal: 1 };
const tryout = (runId: string): TryoutResult => ({
  runId,
  paket: "paket-01",
  startedAt: "2026-12-01T00:00:00.000Z",
  finishedAt: "2026-12-01T03:00:00.000Z",
  outcomes: [],
  responses: {},
  doubtful: [],
});

/** Server tiruan: menerapkan kiriman seperti API (upsert tanpa duplikat). */
function fakeServer() {
  const s: ServerSnapshot = {
    attempts: {},
    tryouts: [],
    bookmarks: [],
    settings: null,
    misc: { topicsRead: {}, activeDays: [], diagnostics: {} },
  };
  const bookmarkAt: Record<string, string> = {};
  return {
    snapshot: () => structuredClone(s),
    receive(raw: unknown) {
      const push = pushPayloadSchema.parse(JSON.parse(JSON.stringify(raw)));
      for (const a of push.attempts) {
        const { questionId, ...attempt } = a;
        const list = (s.attempts[questionId] ??= []);
        if (!list.some((x) => x.id === a.id)) list.push(attempt);
      }
      for (const t of push.tryouts) if (!s.tryouts.some((x) => x.runId === t.runId)) s.tryouts.push(t);
      for (const b of push.bookmarks) {
        if (bookmarkAt[b.id] && bookmarkAt[b.id] >= b.updatedAt) continue;
        bookmarkAt[b.id] = b.updatedAt;
        s.bookmarks = b.deleted ? s.bookmarks.filter((x) => x !== b.id) : [...new Set([...s.bookmarks, b.id])];
      }
      if (push.settings && (!s.settings || push.settings.updatedAt > s.settings.updatedAt)) s.settings = push.settings;
      if (push.misc) s.misc = mergeMisc(s.misc, push.misc);
    },
  };
}

/** Satu perangkat: progres lokal + SyncState, sinkron = tarik lalu kirim sampai habis. */
function device(server: ReturnType<typeof fakeServer>) {
  let progress: Progress = defaultProgress();
  let state: SyncState = emptySyncState();
  return {
    get progress() {
      return progress;
    },
    edit(fn: (p: Progress) => Progress) {
      progress = fn(progress);
    },
    sync(now: Date) {
      ({ progress, state } = applyServer(progress, server.snapshot(), state));
      for (let i = 0; i < 100; i++) {
        const push = computePush(progress, state, now);
        if (!push) return i;
        server.receive(push);
        state = afterPush(state, push);
      }
      throw new Error("tidak selesai");
    },
  };
}

describe("sinkronisasi", () => {
  it("dua perangkat menyatu tanpa duplikat, termasuk bookmark yang dilepas", () => {
    const server = fakeServer();
    const hp = device(server);
    const laptop = device(server);

    hp.edit((p) => toggleBookmark(recordAttempt(p, "pu-a-001", ok, "topik", at(1)), "pu-a-001"));
    hp.edit((p) => setTopicRead(p, "pu", "silogisme", true, at(1)));
    hp.sync(at(1));

    laptop.sync(at(2));
    expect(laptop.progress.attempts["pu-a-001"]).toHaveLength(1);
    expect(laptop.progress.bookmarks).toEqual(["pu-a-001"]);
    expect(laptop.progress.topicsRead).toEqual({ "pu/silogisme": "2026-12-01" });

    // Laptop melepas bookmark dan menandai topik belum dibaca; HP menambah jawaban.
    laptop.edit((p) => setTopicRead(toggleBookmark(p, "pu-a-001"), "pu", "silogisme", false, at(3)));
    laptop.edit((p) => updateSettings(p, { targetPtn: "ITB" }, at(3)));
    laptop.sync(at(3));
    hp.edit((p) => recordAttempt(p, "pu-a-002", ok, "topik", at(4)));
    hp.sync(at(4));

    expect(hp.progress.bookmarks).toEqual([]);
    expect(hp.progress.topicsRead).toEqual({});
    expect(hp.progress.settings.targetPtn).toBe("ITB");
    laptop.sync(at(5));
    expect(Object.keys(laptop.progress.attempts).sort()).toEqual(["pu-a-001", "pu-a-002"]);
    expect(server.snapshot().attempts["pu-a-001"]).toHaveLength(1);
    // Setelah menyatu, tidak ada lagi yang perlu dikirim.
    expect(hp.sync(at(6))).toBe(0);
    expect(laptop.sync(at(6))).toBe(0);
  });

  it("perubahan lokal yang belum terkirim tidak ditimpa saat menarik dari server", () => {
    const server = fakeServer();
    const a = device(server);
    a.edit((p) => toggleBookmark(p, "x"));
    a.sync(at(1));
    a.edit((p) => toggleBookmark(toggleBookmark(p, "x"), "y")); // lepas x, tandai y (belum terkirim)
    const local = a.progress;
    const prev = { ...emptySyncState(), bookmarks: ["x"] };
    const { progress } = applyServer(local, server.snapshot(), prev);
    expect(progress.bookmarks).toEqual(["y"]);
  });

  it("mengirim dalam potongan sesuai batas dan hasilnya lolos validasi API", () => {
    let p = defaultProgress();
    for (let i = 0; i < SYNC_LIMITS.attempts + 20; i++) p = recordAttempt(p, `pk-a-${i}`, ok, "subtes", at(1));
    for (let i = 0; i < 7; i++) p = addTryoutResult(p, tryout(`run-${i}`));
    p = setDiagnostic(p, "pu", { at: "2026-12-01T00:00:00.000Z", weak: ["a"], strong: [] });
    const first = computePush(p, emptySyncState(), at(1))!;
    expect(first.attempts).toHaveLength(SYNC_LIMITS.attempts);
    expect(first.tryouts).toHaveLength(SYNC_LIMITS.tryouts);
    expect(pushPayloadSchema.safeParse(JSON.parse(JSON.stringify(first))).success).toBe(true);
    const second = computePush(p, afterPush(emptySyncState(), first), at(1))!;
    expect(second.attempts).toHaveLength(20);
    expect(second.tryouts).toHaveLength(2);
    expect(computePush(p, afterPush(afterPush(emptySyncState(), first), second), at(1))).toBeNull();
  });

  it("API menolak data yang tidak valid", () => {
    expect(pushPayloadSchema.safeParse({ attempts: [{ questionId: "../x" }] }).success).toBe(false);
    expect(pushPayloadSchema.safeParse({ hacker: true }).success).toBe(false);
    expect(pushPayloadSchema.safeParse({ bookmarks: [{ id: "A B", deleted: false, updatedAt: "x" }] }).success).toBe(false);
    expect(pushPayloadSchema.safeParse({}).success).toBe(true);
  });
});

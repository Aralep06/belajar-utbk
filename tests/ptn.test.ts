import { describe, expect, it } from "vitest";
import { PTN_ALIASES } from "@/config/ptn";
import { settingsSchema } from "@/lib/progress/model";
import { getAllPtn, getPtnList } from "@/lib/ptn/load";
import { findProdi, findPtn, prodiLabel, searchOptions, selectivity, type Prodi } from "@/lib/ptn/model";

const all = getAllPtn();
const list = getPtnList();
const ptn = (name: string) => all.find((p) => p.name === name)!;
const searchPtn = (q: string) => searchOptions(list, q, (p) => [p.name, ...p.aliases, p.city, p.province]).map((p) => p.name);
const searchProdi = (name: string, q: string) => searchOptions(ptn(name).prodi, q, (p) => [p.name, p.level]).map(prodiLabel);

describe("data PTN", () => {
  it("lengkap sesuai file sumber", () => {
    const prodi = all.flatMap((p) => p.prodi);
    expect(all).toHaveLength(146);
    expect(prodi.filter((p) => p.snbt)).toHaveLength(5140);
    expect(prodi.filter((p) => p.snbp)).toHaveLength(5142);
  });

  it("kode unik dan label prodi unik di tiap PTN", () => {
    expect(new Set(all.map((p) => p.code)).size).toBe(all.length);
    const codes = all.flatMap((p) => p.prodi.map((x) => x.code));
    expect(new Set(codes).size).toBe(codes.length);
    for (const p of all) expect(new Set(p.prodi.map(prodiLabel)).size, p.name).toBe(p.prodi.length);
  });

  it("angka sama dengan sumber (Teknik Sipil USK)", () => {
    const p = findProdi(ptn("Universitas Syiah Kuala").prodi, "Teknik Sipil (S1)")!;
    expect(p.code).toBe(11111002);
    expect(p.snbt).toEqual({ quota: 100, last: { year: 2025, applicants: 736, quota: 100 } });
    expect(selectivity(p.snbt)).toBeCloseTo(13.59, 2);
    expect(p.snbp).toEqual({ quota: 84, last: { year: 2025, applicants: 515, quota: 84 } });
  });

  it("setiap pilihan muat di pengaturan dan ditemukan lagi setelah disimpan", () => {
    for (const p of all) {
      expect(findPtn(list, p.name)?.code).toBe(p.code);
      expect(settingsSchema.shape.targetPtn.safeParse(p.name).success).toBe(true);
      for (const x of p.prodi) {
        expect(settingsSchema.shape.targetProdi.safeParse(prodiLabel(x)).success).toBe(true);
        expect(findProdi(p.prodi, prodiLabel(x))?.code).toBe(x.code);
      }
    }
  });

  it("singkatan menunjuk PTN yang ada dan tidak bentrok", () => {
    for (const name of Object.keys(PTN_ALIASES)) expect(ptn(name), name).toBeDefined();
    const aliases = Object.values(PTN_ALIASES).flat().map((a) => a.toLowerCase());
    expect(new Set(aliases).size).toBe(aliases.length);
  });
});

describe("pencarian dan pencocokan target", () => {
  it("menemukan PTN lewat singkatan, nama, atau provinsi", () => {
    expect(searchPtn("ugm")).toEqual(["Universitas Gadjah Mada"]);
    expect(searchPtn("UI")[0]).toBe("Universitas Indonesia");
    expect(searchPtn("negeri malang")).toContain("Universitas Negeri Malang");
    expect(searchPtn("gorontalo")).toContain("Universitas Negeri Gorontalo");
    expect(searchPtn("tidak ada")).toEqual([]);
    expect(searchPtn("  ")).toHaveLength(list.length);
  });

  it("menemukan prodi yang disingkat di sumber", () => {
    const abbreviated = all.flatMap((p) => p.prodi.map((x) => [p.name, x] as const)).find(([, x]) => x.name === "Pend. Kimia")!;
    expect(searchProdi(abbreviated[0], "pendidikan kimia")).toContain("Pend. Kimia (S1)");
  });

  it("isian lama yang diketik bebas tetap dikenali kalau jelas, dan tidak ditebak kalau tidak", () => {
    expect(findPtn(list, "UGM")?.name).toBe("Universitas Gadjah Mada");
    expect(findPtn(list, "Kampus impian")).toBeUndefined();
    expect(findPtn(list, "")).toBeUndefined();
    const mk = (code: number, name: string, level: string): Prodi => ({ code, name, level, snbt: null, snbp: null });
    const prodi = [mk(1, "Akuntansi", "S1"), mk(2, "Akuntansi", "D4"), mk(3, "Hukum", "S1")];
    expect(findProdi(prodi, "hukum")?.code).toBe(3);
    expect(findProdi(prodi, "Akuntansi")).toBeUndefined();
    expect(findProdi(prodi, "Akuntansi (D4)")?.code).toBe(2);
  });

  it("keketatan kosong untuk prodi baru dan prodi tanpa peminat", () => {
    expect(selectivity(null)).toBeNull();
    expect(selectivity({ quota: 20, last: null })).toBeNull();
    expect(selectivity({ quota: 20, last: { year: 2025, applicants: 0, quota: 10 } })).toBeNull();
  });
});

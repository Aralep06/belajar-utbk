import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { PTN_ALIASES } from "@/config/ptn";
import type { AdmissionPath, PtnDetail, PtnInfo } from "./model";

const FILE = path.join(process.cwd(), "src/data/ptn-snpmb.json");

const count = z.number().int().min(0);

/** [kuota, tahun data terakhir, peminat, kuota tahun terakhir] */
const pathSchema = z
  .union([z.tuple([count, count, count, count]), z.tuple([count, z.null(), z.null(), z.null()])])
  .nullable()
  .transform((v): AdmissionPath | null =>
    v && { quota: v[0], last: v[1] === null ? null : { year: v[1], applicants: v[2], quota: v[3] } },
  );

const fileSchema = z.object({
  ptn: z.array(
    z.object({
      kode: count,
      nama: z.string().min(1).max(120),
      jenis: z.string(),
      provinsi: z.string(),
      kota: z.string(),
      situs: z.url({ protocol: /^https?$/ }),
      prodi: z.array(z.tuple([count, z.string().min(1), z.enum(["S1", "D4", "D3"]), pathSchema, pathSchema])).min(1),
    }),
  ),
});

let cache: PtnDetail[] | undefined;

export function getAllPtn(): PtnDetail[] {
  cache ??= fileSchema.parse(JSON.parse(fs.readFileSync(FILE, "utf8"))).ptn.map((p) => ({
    code: p.kode,
    name: p.nama,
    kind: p.jenis,
    province: p.provinsi,
    city: p.kota,
    site: p.situs,
    aliases: PTN_ALIASES[p.nama] ?? [],
    prodi: p.prodi
      .map(([code, name, level, snbt, snbp]) => ({ code, name, level, snbt, snbp }))
      .sort((a, b) => a.name.localeCompare(b.name, "id") || a.level.localeCompare(b.level)),
  }));
  return cache;
}

/** Daftar PTN tanpa prodi, urut nama. */
export function getPtnList(): PtnInfo[] {
  return getAllPtn()
    .map(({ code, name, kind, province, city, site, aliases }) => ({ code, name, kind, province, city, site, aliases }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

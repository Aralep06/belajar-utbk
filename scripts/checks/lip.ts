/**
 * Hitung ulang kunci soal LIP yang berisi hitungan dari tabel (tidak wajib, tetapi angka di soal
 * dan opsi harus tetap konsisten bila tabelnya diubah).
 */
import type { Checks } from "./types";
import { pickers, mean } from "./helpers";

const { pick, pickText } = pickers("lip");
const id = (n: number) => n.toLocaleString("id-ID");

export const checks: Checks = {
  // perpustakaan 12.000 → 15.000
  "lip-membaca-data-004": () => pick("lip-membaca-data-004", ((15000 - 12000) / 12000) * 100),
  // rata-rata jagung dengan dan tanpa pupuk
  "lip-membaca-data-005": () => pickText("lip-membaca-data-005", `${mean([42, 45, 48]) - mean([35, 38, 32])} cm`),
  // persentase siswa bersepeda per kelas
  "lip-membaca-data-007": () => {
    const kelas: [string, number, number][] = [["X-1", 36, 9], ["X-2", 30, 9], ["X-3", 32, 8]];
    const best = [...kelas].sort((a, b) => b[2] / b[1] - a[2] / a[1]);
    if (best[0][2] / best[0][1] === best[1][2] / best[1][1]) throw new Error("persentase tertinggi tidak tunggal");
    return pickText("lip-membaca-data-007", best[0][0]);
  },
  // sampah kertas 35% dari 60 kg
  "lip-membaca-data-008": () => pickText("lip-membaca-data-008", `${id(0.35 * 60)} kg`),
  // atap: selisih terbesar abu-abu vs putih
  "lip-menafsirkan-data-004": () => {
    const rows: [string, number, number][] = [["10.00", 34, 31], ["12.00", 38, 33], ["14.00", 37, 33]];
    const [jam, a, p] = [...rows].sort((x, y) => y[1] - y[2] - (x[1] - x[2]))[0];
    return pickText("lip-menafsirkan-data-004", `pukul ${jam}, selisih ${a - p} °C`);
  },
  // pasar: 25% dari 200 rumah tangga
  "lip-menafsirkan-data-006": () => pickText("lip-menafsirkan-data-006", `${0.25 * 200} rumah tangga`),
  // merantau: tertinggi − terendah
  "lip-menafsirkan-data-008": () => {
    const v = [40, 115, 35, 45, 120, 38];
    return pickText("lip-menafsirkan-data-008", `${Math.max(...v) - Math.min(...v)} orang`);
  },
  // uang saku: 36 dari 180
  "lip-menafsirkan-data-009": () => pick("lip-menafsirkan-data-009", (36 / 180) * 100),
};

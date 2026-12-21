"""Ubah Data_SNPMB.xlsx (sheet "Daftar PTN", "Prodi SNBT", "Prodi SNBP") menjadi src/data/ptn-snpmb.json.

Pakai: python3 scripts/import-ptn.py <file.xlsx> src/data/ptn-snpmb.json   (butuh openpyxl)

Angka disalin apa adanya. Nama hanya dirapikan: spasi ganda dibuang dan huruf kapital semua diubah menjadi
huruf judul, kecuali singkatan di KAPITAL. Singkatan dan salah ketik dari sumber tidak diperbaiki.
"""

import json
import re
import sys

import openpyxl

KAPITAL = set(
    "UIN ISI ISBI UPN PENS DKV FITB FMIPA FSRD FTI FTMD FTTM STEI SITH SBM SF SI SP RI II IPA IPS ITS PAUD PG PGSD "
    "PGPAUD FIKKIA PIPS PJKR PKO PLB PLS PSDKU PDSKU PTNG PWK SD TV UNESA UPI UT S1 IH IP IKS MBD NK OR K C M R S K.H. BJ. P.KH".split()
)
KHUSUS = {"PKN": "PKn", "PPKN": "PPKn", "SJECH": "Sjech"}
KECIL = {"DAN", "DI", "UNTUK", "DENGAN"}


def rapikan(teks):
    def kata(m):
        w = m.group(0)
        if w in KHUSUS:
            return KHUSUS[w]
        if w in KAPITAL:
            return w
        if w in KECIL and m.start() > 0:
            return w.lower()
        return re.sub(r"[A-Z]+", lambda x: x.group(0).capitalize(), w)

    return re.sub(r"[^\s()/,\"\-]+", kata, " ".join(teks.split()))


def baris(wb, sheet):
    rows = wb[sheet].iter_rows(values_only=True)
    kepala = next(rows)
    return [dict(zip(kepala, r)) for r in rows]


def jalur(r):
    """[kuota tahun ini, tahun data terakhir, peminat, kuota tahun terakhir]; tiga terakhir null untuk prodi baru."""
    if r is None:
        return None
    return [r["Kuota 2026"], r["Tahun Data Terakhir"], r["Peminat Tahun Terakhir"], r["Kuota Tahun Terakhir"]]


def main(sumber, tujuan):
    wb = openpyxl.load_workbook(sumber, data_only=True)
    snbt = {r["Kode Prodi"]: r for r in baris(wb, "Prodi SNBT")}
    snbp = {r["Kode Prodi"]: r for r in baris(wb, "Prodi SNBP")}
    per_ptn = {}
    for kode in sorted(snbt.keys() | snbp.keys()):
        r = snbt.get(kode) or snbp[kode]
        per_ptn.setdefault(r["Kode PTN"], []).append(
            [kode, rapikan(r["Program Studi"]), r["Jenjang"], jalur(snbt.get(kode)), jalur(snbp.get(kode))]
        )
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    ptn = []
    for p in baris(wb, "Daftar PTN"):
        info = {
            "kode": p["Kode PTN"],
            "nama": rapikan(p["Nama PTN"]),
            "jenis": p["Jenis PTN"],
            "provinsi": p["Provinsi"],
            "kota": p["Kota/Kabupaten"],
            "situs": p["Website"].strip(),
        }
        prodi = ",\n".join(dump(x) for x in per_ptn.pop(p["Kode PTN"], []))
        ptn.append(dump(info)[:-1] + ',"prodi":[\n' + prodi + "\n]}")
    if per_ptn:
        sys.exit(f"Kode PTN tidak ada di sheet Daftar PTN: {sorted(per_ptn)}")
    with open(tujuan, "w", encoding="utf-8") as f:
        f.write('{"ptn":[\n' + ",\n".join(ptn) + "\n]}\n")


main(sys.argv[1], sys.argv[2])

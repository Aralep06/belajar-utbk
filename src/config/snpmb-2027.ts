/**
 * Ringkasan "Informasi Seleksi Masuk Perguruan Tinggi Negeri Tahun 2027" (paparan SNPMB, Desember 2026),
 * ditampilkan di halaman /informasi. Isi di sini adalah kutipan informasi resmi, bukan konfigurasi latihan:
 * komposisi subtes yang dipakai latihan dan tryout tetap hanya dari `subtests.ts`.
 */

export const SNPMB_INFO_SOURCE = "Paparan Informasi Seleksi Masuk Perguruan Tinggi Negeri Tahun 2027 (SNPMB)";

/** Tanggal ringkasan ini terakhir dicocokkan dengan sumbernya (YYYY-MM-DD). */
export const SNPMB_INFO_UPDATED = "2026-12-21";

/** Hari pertama pelaksanaan UTBK 2027 (resmi). Dipakai hitung mundur di Beranda dan rencana belajar. */
export const UTBK_START_DATE = "2027-04-20";

export type DateRow = { label: string; date: string; isNew?: boolean };

export const PRINCIPLES = ["Fleksibel", "Adil", "Efisien", "Larangan berkonflik", "Transparan", "Akuntabel"];

export const GOALS = [
  "Memfasilitasi PTN memperoleh calon mahasiswa berdasarkan prestasi akademik dan/atau nonakademik melalui jalur SNBP.",
  "Memfasilitasi PTN memperoleh calon mahasiswa berdasarkan hasil UTBK melalui jalur SNBT.",
];

export const PATHS = [
  {
    name: "SNBP",
    full: "Seleksi Nasional Berdasarkan Prestasi",
    notes: ["Berdasarkan penilaian prestasi akademik dan/atau nonakademik.", "Biaya ditanggung pemerintah."],
    blu: "minimal 20%",
    ptnbh: "minimal 20%",
  },
  {
    name: "SNBT",
    full: "Seleksi Nasional Berdasarkan Tes",
    notes: ["Berdasarkan hasil nilai UTBK.", "Biaya ditanggung peserta dan subsidi pemerintah."],
    blu: "minimal 40%",
    ptnbh: "minimal 30%",
  },
  {
    name: "Seleksi Mandiri",
    full: "Mekanisme ditentukan masing-masing PTN",
    notes: ["Dapat menggunakan nilai UTBK 2027."],
    blu: "sisa alokasi",
    ptnbh: "sisa alokasi",
  },
];

export const QUOTA_BASIS = "Permendiktisaintek No. 3 Tahun 2026";

export const ACCOUNT_DATES: DateRow[] = [
  { label: "Registrasi Akun SNPMB Sekolah", date: "4–22 Januari 2027" },
  { label: "Registrasi Akun SNPMB Siswa untuk SNBP", date: "13 Januari – 16 Februari 2027" },
  { label: "Registrasi Akun SNPMB Siswa untuk SNBT", date: "13 Januari – 5 April 2027" },
];

export const ACCOUNT_NOTES = [
  "Akun SNPMB Sekolah dipakai untuk mengisi PDSS. Sekolah tidak perlu menunggu siswa registrasi akun. Sekolah yang sudah punya akun tidak perlu registrasi lagi.",
  "Akun SNPMB Siswa dipakai untuk mendaftar SNBP dan UTBK-SNBT 2027.",
  "Lulusan gap year wajib registrasi akun baru.",
];

export const PORTAL_URL = "https://portal.snpmb.id";
export const OFFICIAL_URL = "https://snpmb.id";

export const PORTFOLIO_FIELDS = [
  "Olahraga",
  "Seni Musik",
  "Teater",
  "Seni Pedalangan",
  "Seni Rupa, Desain, dan Kriya",
  "Seni Karawitan",
  "Fotografi",
  "Sendratasik (Seni Pertunjukan)",
  "Seni Tari",
  "Etnomusikologi",
  "Film dan Televisi",
];

export const SNBP = {
  participants: "Siswa SMA/SMK/MA kelas terakhir pada tahun 2027 yang memiliki prestasi unggul.",
  cost: "Peserta tidak dikenai biaya.",
  general: [
    "SNBP dilakukan berdasarkan hasil penelusuran prestasi akademik dengan rapor dan/atau prestasi nonakademik siswa.",
    "Sekolah peserta harus mempunyai NPSN, memakai kurikulum nasional, dan mengisi nilai rapor siswa eligible di PDSS (Pangkalan Data Sekolah dan Siswa) dengan lengkap dan benar.",
    "Sekolah harus memiliki Akun SNPMB Sekolah untuk mengisi PDSS.",
    "Siswa mempunyai nilai lengkap Tes Kemampuan Akademik (TKA) Kemendikdasmen.",
    "Siswa harus memiliki Akun SNPMB Siswa untuk mendaftar SNBP.",
    "Peserta yang lulus SNBP 2027 tidak dapat mendaftar UTBK-SNBT dan seleksi jalur Mandiri di PTN mana pun.",
  ],
  quota: ["Akreditasi A: 40% siswa", "Akreditasi B: 30% siswa", "Akreditasi C dan lainnya: 20% siswa"],
  quotaBonus: "Baru: sekolah yang mengisi PDSS dengan e-Rapor lengkap mendapat tambahan kuota 5%.",
  eligible: [
    "Siswa terbaik yang masuk dalam kuota sekolah.",
    "Siswa yang mempunyai nilai lengkap TKA Kemendikdasmen.",
    "Siswa memenuhi persyaratan program studi yang dituju.",
  ],
  ranking: [
    "Peringkat siswa ditentukan sekolah dari nilai rerata semua mata pelajaran pada semua semester, kecuali semester terakhir.",
    "Sekolah boleh menambahkan kriteria lain berupa prestasi akademik atau prestasi lainnya.",
  ],
  pdss: [
    "PDSS hanya menampung kurikulum yang diselenggarakan secara nasional.",
    "Sekolah memastikan data sekolah sudah benar di Pusdatin Kemendikdasmen; kebenaran data siswa eligible menjadi tanggung jawab kepala sekolah.",
    "Baru: pengisian PDSS bisa dengan cara hybrid (jenis studi, peringkat siswa eligible, kurikulum, lalu penarikan nilai e-Rapor dan pengisian nilai) atau cara e-Rapor (nilai diambil otomatis dari e-Rapor, dapat tambahan kuota 5%).",
    "Pengisian PDSS selesai jika sekolah berhasil mengunduh Bukti Finalisasi Pengisian PDSS. Statusnya bisa dilihat di menu \"SNBP >> Monitoring PDSS\" di laman resmi SNPMB.",
  ],
  programChoice: [
    "Boleh memilih program studi di PTN akademik dan/atau PTN vokasi.",
    "Boleh memilih dua program studi dari satu atau dua PTN.",
    "Kalau memilih satu program studi, PTN-nya boleh di provinsi mana pun.",
    "Kalau memilih dua program studi, salah satunya harus di PTN yang satu provinsi dengan sekolah asal.",
    "Daftar program studi dan daya tampung SNBP ada di snpmb.id.",
  ],
  portfolio:
    "Siswa yang memilih program studi olahraga dan seni harus mengunggah tugas portofolio: mengerjakan tugas terstandar dan mengunggah bukti karya, rekaman penampilan, dan/atau rekam jejak prestasi secara elektronik.",
  components: [
    "Rata-rata nilai rapor seluruh mata pelajaran, bobot paling sedikit 50%.",
    "Nilai rapor paling banyak 2 mata pelajaran pendukung program studi, portofolio, dan/atau prestasi, bobot paling banyak 50%.",
  ],
  componentsNote:
    "Persentase kedua komponen, dua mata pelajaran pendukung, dan kategori prestasi ditetapkan masing-masing PTN.",
  stages: [
    "Peserta diseleksi berdasarkan urutan pilihan program studi.",
    "Jika tidak lulus di pilihan pertama, peserta diikutkan seleksi pilihan kedua.",
  ],
  sanctions: [
    "Sekolah yang terbukti curang dapat dikenai sanksi hingga pembatalan kepesertaan dalam SNBP.",
    "Peserta yang lulus SNBP lalu terbukti curang dapat dibatalkan kelulusannya.",
  ],
  dates: [
    { label: "Pengumuman kuota sekolah", date: "29 Desember 2026" },
    { label: "Sanggah kuota sekolah", date: "29 Desember 2026 – 15 Januari 2027" },
    { label: "Registrasi Akun SNPMB Sekolah", date: "4–22 Januari 2027" },
    { label: "Pengisian PDSS oleh sekolah", date: "4 Januari – 1 Februari 2027" },
    { label: "Registrasi Akun SNPMB Siswa", date: "13 Januari – 16 Februari 2027" },
    { label: "Pendaftaran SNBP", date: "2–16 Februari 2027" },
    { label: "Pengumuman hasil SNBP", date: "30 Maret 2027" },
    { label: "Unduh kartu peserta SNBP", date: "2 Februari – 30 April 2027" },
  ] satisfies DateRow[],
};

export const SNBT = {
  participants: [
    "Lulusan SMA/MA/SMK/sederajat tahun 2025, 2026, dan 2027.",
    "Lulusan Paket C tahun 2025, 2026, dan 2027 dengan umur maksimal 25 tahun (per 1 Juli 2027).",
  ],
  cost: "Biaya UTBK Rp200.000,00, dibayar melalui bank mitra (ditanggung peserta dan subsidi pemerintah). Panduan pembayaran tiap bank mitra bisa diunduh di laman SNPMB.",
  general: [
    "Hasil UTBK 2027 digunakan untuk seleksi jalur SNBT 2027.",
    "Seleksi SNBT 2027 memakai hasil UTBK 2027, dikombinasikan dengan penilaian portofolio bagi peserta yang memilih program studi seni dan/atau olahraga.",
    "Siswa yang sudah lulus SNBP 2027, SNBP 2026, atau SNBP 2025 tidak dapat mendaftar UTBK-SNBT 2027.",
  ],
  schedule: "Satu gelombang, 10 hari (20–29 April 2027), 2 sesi per hari.",
  requirements: [
    `Memiliki Akun SNPMB Siswa. Registrasi di ${PORTAL_URL} paling lambat 5 April 2027 pukul 15.00 WIB.`,
    "Warga Negara Indonesia (WNI) yang memiliki NIK.",
    "Siswa SMA/SMK/MA atau sederajat kelas terakhir tahun 2027, atau peserta didik Paket C tahun 2027 dengan umur maksimal 25 tahun (per 1 Juli 2027).",
    "Siswa yang belum punya ijazah membawa surat keterangan sebagai siswa kelas terakhir, sekurang-kurangnya dengan pas foto berwarna terbaru, cap sekolah, dan tanda tangan kepala sekolah.",
    "Lulusan SMA/SMK/MA atau sederajat tahun 2025 dan 2026, atau lulusan Paket C tahun 2025 dan 2026 dengan umur maksimal 25 tahun (per 1 Juli 2027).",
    "Lulusan SMA sederajat dari luar negeri harus memiliki ijazah yang sudah disetarakan.",
    "Peserta yang memilih program studi seni dan/atau olahraga wajib mengunggah portofolio.",
    "Memiliki kesehatan yang memadai sehingga tidak mengganggu kelancaran studi.",
    "Peserta berkebutuhan khusus tunanetra wajib mengunggah Surat Pernyataan Tunanetra.",
    "Membayar biaya UTBK.",
  ],
  programRules: [
    "Peserta bebas memilih program studi di PTN akademik atau PTN vokasi.",
    "Peserta boleh memilih maksimal 4 program studi dengan ketentuan pada tabel.",
    "Urutan pilihan program studi menyatakan prioritas.",
  ],
  programChoices: [
    {
      count: "1 pilihan",
      rule: "Bebas memilih program studi apa pun.",
      examples: ["1 Sarjana", "1 Diploma Empat/Sarjana Terapan", "1 Diploma Tiga"],
    },
    {
      count: "2 pilihan",
      rule: "Bebas memilih program studi apa pun.",
      examples: [
        "2 Sarjana",
        "1 Sarjana dan 1 D4/Sarjana Terapan",
        "1 Sarjana dan 1 D3",
        "2 D4/Sarjana Terapan",
        "2 D3",
        "1 D4/Sarjana Terapan dan 1 D3",
      ],
    },
    {
      count: "3 pilihan",
      rule: "2 program akademik dan 1 vokasi; atau 1 akademik dan 2 vokasi; atau 3 vokasi dengan minimal 1 program D3.",
      examples: [
        "2 Sarjana dan 1 D4/Sarjana Terapan",
        "2 Sarjana dan 1 D3",
        "1 Sarjana dan 2 D4/Sarjana Terapan",
        "1 Sarjana dan 2 D3",
        "1 Sarjana, 1 D4/Sarjana Terapan, dan 1 D3",
        "2 D4/Sarjana Terapan dan 1 D3",
        "3 D3",
      ],
    },
    {
      count: "4 pilihan",
      rule: "2 program akademik dan 2 vokasi dengan minimal 1 program D3; atau 1 akademik dan 3 vokasi dengan minimal 1 program D3.",
      examples: [
        "2 Sarjana, 1 D4/Sarjana Terapan, dan 1 D3",
        "2 Sarjana dan 2 D3",
        "1 Sarjana, 2 D4/Sarjana Terapan, dan 1 D3",
        "1 Sarjana, 1 D4/Sarjana Terapan, dan 2 D3",
        "1 Sarjana dan 3 D3",
      ],
    },
  ],
  portfolio: [
    "Peserta yang memilih program studi olahraga dan seni harus mengunggah tugas portofolio.",
    "Portofolio yang pernah diunggah saat pendaftaran SNBP 2027 boleh dipakai lagi.",
  ],
  /** Komposisi UTBK 2027 sesuai paparan resmi (hanya untuk tampilan); latihan dan tryout memakai `subtests.ts`. */
  utbk: {
    duration: "195 menit",
    groups: [
      {
        name: "Tes Potensi Skolastik",
        items: [
          { name: "Penalaran Umum", detail: "Penalaran Induktif 10 soal, Penalaran Deduktif 10 soal, Penalaran Kuantitatif 10 soal", count: 30 },
          { name: "Pengetahuan dan Pemahaman Umum", count: 20 },
          { name: "Pemahaman Bacaan dan Menulis", count: 20 },
          { name: "Pengetahuan Kuantitatif", count: 20 },
        ],
      },
      {
        name: "Tes Literasi",
        items: [
          { name: "Literasi Ilmu Pengetahuan", count: 30 },
          { name: "Literasi Bahasa Inggris", count: 20 },
          { name: "Penalaran Matematika", count: 20 },
        ],
      },
    ] as { name: string; items: { name: string; detail?: string; count: number }[] }[],
  },
  dates: [
    { label: "Registrasi Akun SNPMB Siswa", date: "13 Januari – 5 April 2027" },
    { label: "Pendaftaran UTBK-SNBT", date: "29 Maret – 5 April 2027" },
    { label: "Pembayaran biaya UTBK", date: "29 Maret – 6 April 2027" },
    { label: "Unduh kartu peserta UTBK-SNBT", date: "11–14 April 2027" },
    { label: "Pelaksanaan UTBK", date: "20–29 April 2027" },
    { label: "Sanggah keikutsertaan UTBK", date: "7–11 Mei 2027", isNew: true },
    { label: "Pengumuman hasil SNBT", date: "1 Juni 2027" },
    { label: "Unduh sertifikat UTBK", date: "1 Juni – 23 Juli 2027" },
  ] satisfies DateRow[],
};

export const CONTACTS = [
  { label: "Laman resmi", value: "snpmb.id", href: "https://snpmb.id" },
  { label: "Help desk", value: "halo.snpmb.id", href: "https://halo.snpmb.id" },
  { label: "Email", value: "info@snpmb.id", href: "mailto:info@snpmb.id" },
  { label: "Call center", value: "0804 1 450 450", href: "tel:08041450450" },
  { label: "Media sosial", value: "@snpmb_id dan SNPMB ID" },
  {
    label: "Front desk",
    value: "Unit Layanan Terpadu (ULT), Gedung Kemendiktisaintek Lantai 1, Jalan Pintu I Senayan, Jakarta Pusat 10270",
  },
];

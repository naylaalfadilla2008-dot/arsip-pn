// Mengisi akun awal  ->  npm run db:seed   (aman dijalankan berulang)
require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const USERS = [
  {
    nama: "Petugas Utama",
    email: "petugas@nsprime.co.id",
    password: "Petugas#12345",
    peran: "petugas",
    divisi: null,
  },
  {
    nama: "Kepala Divisi IT dan Teknologi",
    email: "kadiv.it@nsprime.co.id",
    password: "Kadiv#12345",
    peran: "kepala_divisi",
    divisi: "IT dan Teknologi",
  },
  {
    nama: "Kepala Divisi Marketing",
    email: "kadiv.marketing@nsprime.co.id",
    password: "Kadiv#12345",
    peran: "kepala_divisi",
    divisi: "Marketing",
  },
  {
    nama: "Kepala Divisi Keuangan",
    email: "kadiv.keuangan@nsprime.co.id",
    password: "Kadiv#12345",
    peran: "kepala_divisi",
    divisi: "Keuangan",
  },
  {
    nama: "Kepala Divisi SDM",
    email: "kadiv.sdm@nsprime.co.id",
    password: "Kadiv#12345",
    peran: "kepala_divisi",
    divisi: "SDM",
  },
  {
    nama: "Kepala Divisi Kerjasama",
    email: "kadiv.kerjasama@nsprime.co.id",
    password: "Kadiv#12345",
    peran: "kepala_divisi",
    divisi: "Kerjasama",
  },
];

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "arsip_surat",
  });
  try {
    for (const u of USERS) {
      const hash = await bcrypt.hash(u.password, 10);
      const [res] = await conn.execute(
        `INSERT IGNORE INTO users (nama, email, password, peran, divisi, status, wajib_ganti_password)
         VALUES (?, ?, ?, ?, ?, 'aktif', 0)`,
        [u.nama, u.email, hash, u.peran, u.divisi],
      );
      console.log(`${res.affectedRows ? "dibuat " : "sudah ada"}  ${u.email}`);
    }
    console.log(
      "\nSelesai. Segera ganti password akun contoh sebelum dipakai sungguhan.",
    );
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error("Gagal seed:", err.message);
  process.exit(1);
});

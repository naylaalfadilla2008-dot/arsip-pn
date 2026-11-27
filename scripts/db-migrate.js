// Menambahkan tabel baru tanpa menghapus data  ->  npm run db:migrate   (aman dijalankan berulang)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'arsip_surat',
    multipleStatements: true,
  });
  try {
    const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'migrasi-02-surat-keluar-divisi.sql'), 'utf8');
    await conn.query(sql);
    const [r] = await conn.query("SHOW TABLES LIKE 'surat_keluar_divisi'");
    console.log(r.length ? 'Migrasi selesai: tabel surat_keluar_divisi siap.' : 'PERINGATAN: tabel belum terbentuk.');
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error('Gagal migrasi:', err.message);
  process.exit(1);
});

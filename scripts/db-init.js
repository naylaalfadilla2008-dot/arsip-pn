// Membuat database + tabel dari db/schema.sql  ->  npm run db:init
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const dbName = process.env.DB_NAME || 'arsip_surat';
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) throw new Error('DB_NAME hanya boleh huruf, angka, underscore');

  let sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  // nama database default diganti sesuai .env
  sql = sql.replace(/^CREATE DATABASE[\s\S]*?;\s*USE arsip_surat;/m, '');

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE \`${dbName}\``);
    await conn.query(sql);
    console.log(`Database "${dbName}" siap (4 tabel + view v_arsip_surat).`);
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error('Gagal membuat skema:', err.message);
  process.exit(1);
});

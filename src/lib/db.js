import mysql from 'mysql2/promise';

// Satu pool dipakai ulang (penting saat hot-reload di mode dev)
const g = globalThis;

function createPool() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'arsip_surat',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true, // DATE tetap 'YYYY-MM-DD', tanpa geser zona waktu
  });
  pool.on('connection', (conn) => conn.query("SET time_zone = '+07:00'")); // WIB
  return pool;
}

export const pool = g.__arsipPool ?? createPool();
if (process.env.NODE_ENV !== 'production') g.__arsipPool = pool;

/** Jalankan query dengan parameter (aman dari SQL injection). Mengembalikan array baris. */
export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

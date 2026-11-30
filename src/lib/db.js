import pg from 'pg';

const g = globalThis;

function createPool() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  return pool;
}

export const pool = g.__arsipPool ?? createPool();
if (process.env.NODE_ENV !== 'production') g.__arsipPool = pool;

/** Jalankan query dengan parameter. Mengembalikan array baris. */
export async function query(sql, params = []) {
  // Konversi placeholder ? -> $1, $2, ...
  let i = 0;
  const pgSql = sql.replace(/\?/g, () => `$${++i}`);
  try { const res = await pool.query(pgSql, params); return res.rows; }
  catch (e) { console.error('SQL:', pgSql, 'PARAMS:', params, 'ERR:', e.message); throw e; }
}

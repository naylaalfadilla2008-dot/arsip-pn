import { query } from './db';

/** Kepala divisi aktif dengan id tertentu, atau null. */
export async function kadivAktif(id) {
  if (!Number.isInteger(id) || id <= 0) return null;
  const rows = await query(
    "SELECT id, nama, divisi FROM users WHERE id = ? AND peran = 'kepala_divisi' AND status = 'aktif'",
    [id]
  );
  return rows[0] ?? null;
}

/**
 * Daftar kepala divisi aktif untuk pilihan tujuan disposisi.
 * Jika suratId diberikan, yang sudah menerima disposisi surat itu tidak ikut ditampilkan.
 */
export async function daftarKadivAktif(suratId = null) {
  const sql = `SELECT u.id, u.nama, u.divisi FROM users u
                WHERE u.peran = 'kepala_divisi' AND u.status = 'aktif'
                ${suratId ? 'AND NOT EXISTS (SELECT 1 FROM disposisi d WHERE d.surat_masuk_id = ? AND d.kepala_divisi_id = u.id)' : ''}
                ORDER BY u.divisi, u.nama`;
  return query(sql, suratId ? [suratId] : []);
}

/** Buat disposisi baru (status awal: belum dibaca). Melempar ER_DUP_ENTRY bila sudah ada. */
export async function buatDisposisi(suratId, dariUserId, kadivId) {
  await query(
    'INSERT INTO disposisi (surat_masuk_id, dari_user_id, kepala_divisi_id) VALUES (?, ?, ?)',
    [suratId, dariUserId, kadivId]
  );
}

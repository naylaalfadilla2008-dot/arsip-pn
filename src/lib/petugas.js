import { query } from './db';

/** Jumlah petugas aktif selain akun tertentu (dipakai agar selalu ada minimal 1 petugas aktif). */
export async function jumlahPetugasAktifLain(excludeId) {
  const [r] = await query(
    "SELECT COUNT(*) AS n FROM users WHERE peran = 'petugas' AND status = 'aktif' AND id <> ?",
    [excludeId]
  );
  return Number(r.n);
}

export async function cariAkun(id) {
  if (!Number.isInteger(id) || id <= 0) return null;
  const rows = await query('SELECT id, nama, email, peran, divisi, status FROM users WHERE id = ?', [id]);
  return rows[0] ?? null;
}

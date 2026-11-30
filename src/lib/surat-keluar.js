import { query } from './db';

/** Ganti seluruh divisi terkait sebuah surat keluar dengan daftar baru (boleh kosong). */
export async function simpanDivisi(suratId, daftar) {
  await query('DELETE FROM surat_keluar_divisi WHERE surat_keluar_id = ?', [suratId]);
  if (daftar.length) {
    const values = daftar.map(() => '(?, ?)').join(', ');
    const params = daftar.flatMap((divisi) => [suratId, divisi]);
    await query(
      `INSERT INTO surat_keluar_divisi (surat_keluar_id, divisi) VALUES ${values}`,
      params
    );
  }
}

export async function ambilDivisi(suratId) {
  const rows = await query(
    'SELECT divisi FROM surat_keluar_divisi WHERE surat_keluar_id = ? ORDER BY divisi',
    [suratId]
  );
  return rows.map((r) => r.divisi);
}

/** Apakah surat keluar ini ditandai untuk divisi tersebut (hak akses kepala divisi). */
export async function divisiBolehLihat(suratId, divisi) {
  if (!divisi) return false;
  const rows = await query(
    'SELECT 1 AS ok FROM surat_keluar_divisi WHERE surat_keluar_id = ? AND divisi = ?',
    [suratId, divisi]
  );
  return rows.length > 0;
}

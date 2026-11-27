import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';

// Notifikasi surat masuk yang belum dibaca, khusus Kepala Divisi.
export async function GET() {
  const { user, error } = await apiUser(['kepala_divisi']);
  if (error) return error;

  const [{ n }] = await query(
    "SELECT COUNT(*) AS n FROM disposisi WHERE kepala_divisi_id = ? AND status_baca = 'belum_dibaca'",
    [user.id]
  );
  const items = await query(
    `SELECT sm.id, sm.nomor_surat, sm.pengirim, sm.perihal, d.tanggal_disposisi
       FROM disposisi d JOIN surat_masuk sm ON sm.id = d.surat_masuk_id
      WHERE d.kepala_divisi_id = ? AND d.status_baca = 'belum_dibaca'
      ORDER BY d.tanggal_disposisi DESC, d.id DESC
      LIMIT 5`,
    [user.id]
  );
  return NextResponse.json(
    { uid: user.id, jumlah: Number(n), items },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

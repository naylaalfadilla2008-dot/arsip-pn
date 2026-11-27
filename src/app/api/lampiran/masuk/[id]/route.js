import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { MIME, bacaLampiran } from '@/lib/upload';

// GET /api/lampiran/masuk/:id          -> tampil di browser
// GET /api/lampiran/masuk/:id?unduh=1  -> unduh
export async function GET(req, { params }) {
  const { user, error } = await apiUser();
  if (error) return error;

  const tidakAda = () => NextResponse.json({ error: 'Lampiran tidak ditemukan.' }, { status: 404 });

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) return tidakAda();
  const [s] = await query('SELECT nomor_surat, berkas_lampiran FROM surat_masuk WHERE id = ?', [id]);
  if (!s || !s.berkas_lampiran) return tidakAda();

  // Kepala divisi hanya boleh membuka lampiran surat yang didisposisikan kepadanya
  if (user.peran !== 'petugas') {
    const [ok] = await query(
      'SELECT id FROM disposisi WHERE surat_masuk_id = ? AND kepala_divisi_id = ?',
      [id, user.id]
    );
    if (!ok) return tidakAda();
  }

  const isi = await bacaLampiran('masuk', s.berkas_lampiran);
  if (!isi) return tidakAda();

  const ext = s.berkas_lampiran.split('.').pop();
  const unduh = new URL(req.url).searchParams.get('unduh') === '1';
  const nama = `Surat-Masuk-${s.nomor_surat.replace(/[^A-Za-z0-9._-]+/g, '_')}.${ext}`;

  return new Response(isi, {
    headers: {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Disposition': `${unduh ? 'attachment' : 'inline'}; filename="${nama}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

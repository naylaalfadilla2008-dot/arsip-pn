import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { hapusLampiran, simpanLampiran } from '@/lib/upload';
import { firstError } from '@/lib/validators';
import { suratMasukSchema, teksDariFormData } from '@/lib/validators-surat';

export async function PATCH(req, { params }) {
  const { error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const [lama] = Number.isInteger(id) && id > 0
    ? await query('SELECT id, berkas_lampiran FROM surat_masuk WHERE id = ?', [id])
    : [];
  if (!lama) return NextResponse.json({ error: 'Surat tidak ditemukan.' }, { status: 404 });

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Data tidak valid.' }, { status: 400 });

  const teks = teksDariFormData(fd);
  const parsed = suratMasukSchema.safeParse(teks);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const lamp = await simpanLampiran(fd.get('lampiran'), 'masuk');
  if (lamp.error) return NextResponse.json({ error: lamp.error }, { status: 400 });

  // file baru menggantikan yang lama; centang "hapus" menghapus tanpa pengganti
  let berkasAkhir = lama.berkas_lampiran;
  if (lamp.berkas) berkasAkhir = lamp.berkas;
  else if (teks.hapus_lampiran === '1') berkasAkhir = null;

  try {
    await query(
      `UPDATE surat_masuk
          SET nomor_surat = ?, tanggal_surat = ?, tanggal_diterima = ?, pengirim = ?,
              perihal = ?, keterangan = ?, berkas_lampiran = ?
        WHERE id = ?`,
      [d.nomor_surat, d.tanggal_surat, d.tanggal_diterima, d.pengirim, d.perihal, d.keterangan, berkasAkhir, id]
    );
  } catch (e) {
    await hapusLampiran('masuk', lamp.berkas);
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Nomor surat sudah dipakai surat lain.' }, { status: 409 });
    }
    throw e;
  }

  if (berkasAkhir !== lama.berkas_lampiran) await hapusLampiran('masuk', lama.berkas_lampiran);
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req, { params }) {
  const { error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  }

  const [lama] = await query('SELECT id, berkas_lampiran FROM surat_masuk WHERE id = ?', [id]);
  if (!lama) return NextResponse.json({ error: 'Surat tidak ditemukan.' }, { status: 404 });

  await query('DELETE FROM disposisi WHERE surat_masuk_id = ?', [id]);
  await query('DELETE FROM surat_masuk WHERE id = ?', [id]);
  await hapusLampiran('masuk', lama.berkas_lampiran);

  return NextResponse.json({ ok: true });
}

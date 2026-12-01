import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { simpanDivisi } from '@/lib/surat-keluar';
import { hapusLampiran, simpanLampiran } from '@/lib/upload';
import { firstError } from '@/lib/validators';
import { ambilDivisiDariFormData, suratKeluarSchema, teksDariFormData } from '@/lib/validators-surat';

export async function PATCH(req, { params }) {
  const { error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const [lama] = Number.isInteger(id) && id > 0
    ? await query('SELECT id, berkas_lampiran FROM surat_keluar WHERE id = ?', [id])
    : [];
  if (!lama) return NextResponse.json({ error: 'Surat tidak ditemukan.' }, { status: 404 });

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Data tidak valid.' }, { status: 400 });

  const teks = teksDariFormData(fd);
  const parsed = suratKeluarSchema.safeParse(teks);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const dv = ambilDivisiDariFormData(fd);
  if (dv.error) return NextResponse.json({ error: dv.error }, { status: 400 });

  const lamp = await simpanLampiran(fd.get('lampiran'), 'keluar');
  if (lamp.error) return NextResponse.json({ error: lamp.error }, { status: 400 });

  let berkasAkhir = lama.berkas_lampiran;
  if (lamp.berkas) berkasAkhir = lamp.berkas;
  else if (teks.hapus_lampiran === '1') berkasAkhir = null;

  try {
    await query(
      `UPDATE surat_keluar
          SET nomor_surat = ?, tanggal_surat = ?, tujuan = ?, perihal = ?, keterangan = ?, berkas_lampiran = ?
        WHERE id = ?`,
      [d.nomor_surat, d.tanggal_surat, d.tujuan, d.perihal, d.keterangan, berkasAkhir, id]
    );
  } catch (e) {
    await hapusLampiran('keluar', lamp.berkas);
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Nomor surat sudah dipakai surat lain.' }, { status: 409 });
    }
    throw e;
  }

  await simpanDivisi(id, dv.divisi);
  if (berkasAkhir !== lama.berkas_lampiran) await hapusLampiran('keluar', lama.berkas_lampiran);
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req, { params }) {
  const { error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'ID tidak valid.' }, { status: 400 });
  }

  const [lama] = await query('SELECT id, berkas_lampiran FROM surat_keluar WHERE id = ?', [id]);
  if (!lama) return NextResponse.json({ error: 'Surat tidak ditemukan.' }, { status: 404 });

  await query('DELETE FROM surat_keluar_divisi WHERE surat_keluar_id = ?', [id]);
  await query('DELETE FROM surat_keluar WHERE id = ?', [id]);
  await hapusLampiran('keluar', lama.berkas_lampiran);

  return NextResponse.json({ ok: true });
}

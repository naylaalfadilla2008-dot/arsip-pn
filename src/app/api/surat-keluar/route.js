import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { simpanDivisi } from '@/lib/surat-keluar';
import { hapusLampiran, simpanLampiran } from '@/lib/upload';
import { firstError } from '@/lib/validators';
import { ambilDivisiDariFormData, suratKeluarSchema, teksDariFormData } from '@/lib/validators-surat';

export async function POST(req) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Data tidak valid.' }, { status: 400 });

  const parsed = suratKeluarSchema.safeParse(teksDariFormData(fd));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const dv = ambilDivisiDariFormData(fd);
  if (dv.error) return NextResponse.json({ error: dv.error }, { status: 400 });

  const lamp = await simpanLampiran(fd.get('lampiran'), 'keluar');
  if (lamp.error) return NextResponse.json({ error: lamp.error }, { status: 400 });

  let id;
  try {
    const res = await query(
      `INSERT INTO surat_keluar
         (nomor_surat, tanggal_surat, tujuan, perihal, keterangan, berkas_lampiran, dicatat_oleh)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       RETURNING id`,
      [d.nomor_surat, d.tanggal_surat, d.tujuan, d.perihal, d.keterangan, lamp.berkas, user.id]
    );
    id = res[0].id;
  } catch (e) {
    await hapusLampiran('keluar', lamp.berkas);
    if (e.code === '23505') {
      return NextResponse.json({ error: 'Nomor surat sudah terdaftar.' }, { status: 409 });
    }
    throw e;
  }

  await simpanDivisi(id, dv.divisi);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

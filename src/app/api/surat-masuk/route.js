import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { hapusLampiran, simpanLampiran } from '@/lib/upload';
import { firstError } from '@/lib/validators';
import { suratMasukSchema, teksDariFormData } from '@/lib/validators-surat';

export async function POST(req) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: 'Data tidak valid.' }, { status: 400 });

  const parsed = suratMasukSchema.safeParse(teksDariFormData(fd));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const lamp = await simpanLampiran(fd.get('lampiran'), 'masuk');
  if (lamp.error) return NextResponse.json({ error: lamp.error }, { status: 400 });

  try {
    const res = await query(
      `INSERT INTO surat_masuk
         (nomor_surat, tanggal_surat, tanggal_diterima, pengirim, perihal, keterangan, berkas_lampiran, dicatat_oleh)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [d.nomor_surat, d.tanggal_surat, d.tanggal_diterima, d.pengirim, d.perihal, d.keterangan, lamp.berkas, user.id]
    );
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (e) {
    await hapusLampiran('masuk', lamp.berkas); // batalkan file yang sudah terlanjur disimpan
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Nomor surat sudah terdaftar.' }, { status: 409 });
    }
    throw e;
  }
}

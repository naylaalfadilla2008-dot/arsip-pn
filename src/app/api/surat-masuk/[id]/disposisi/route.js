import { NextResponse } from 'next/server';
import { z } from 'zod';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { buatDisposisi, kadivAktif } from '@/lib/disposisi';

const schema = z.object({ kepala_divisi_id: z.coerce.number().int().positive() });

export async function POST(req, { params }) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const [surat] = Number.isInteger(id) && id > 0
    ? await query('SELECT id FROM surat_masuk WHERE id = ?', [id])
    : [];
  if (!surat) return NextResponse.json({ error: 'Surat tidak ditemukan.' }, { status: 404 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Pilih kepala divisi tujuan.' }, { status: 400 });
  }
  const kadiv = await kadivAktif(parsed.data.kepala_divisi_id);
  if (!kadiv) {
    return NextResponse.json({ error: 'Kepala divisi tidak valid atau tidak aktif.' }, { status: 400 });
  }

  try {
    await buatDisposisi(id, user.id, kadiv.id);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: `Surat ini sudah didisposisikan kepada ${kadiv.nama}.` },
        { status: 409 }
      );
    }
    throw e;
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { cariAkun, jumlahPetugasAktifLain } from '@/lib/petugas';
import { statusSchema } from '@/lib/validators';

export async function POST(req, { params }) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const target = await cariAkun(id);
  if (!target) return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });

  const parsed = statusSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Status tidak valid.' }, { status: 400 });
  const { status } = parsed.data;

  if (status === 'nonaktif') {
    if (target.id === user.id) {
      return NextResponse.json({ error: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' }, { status: 400 });
    }
    if (target.peran === 'petugas' && (await jumlahPetugasAktifLain(id)) === 0) {
      return NextResponse.json({ error: 'Harus ada minimal satu petugas aktif.' }, { status: 400 });
    }
  }

  await query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
  return NextResponse.json({ ok: true });
}

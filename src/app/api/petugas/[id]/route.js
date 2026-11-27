import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { cariAkun, jumlahPetugasAktifLain } from '@/lib/petugas';
import { firstError, petugasUpdateSchema } from '@/lib/validators';

export async function PATCH(req, { params }) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const target = await cariAkun(id);
  if (!target) return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });

  const parsed = petugasUpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;
  const divisi = d.peran === 'kepala_divisi' ? d.divisi : null;

  if (target.id === user.id && d.peran !== target.peran) {
    return NextResponse.json({ error: 'Anda tidak dapat mengubah peran akun Anda sendiri.' }, { status: 400 });
  }
  if (target.peran === 'petugas' && target.status === 'aktif' && d.peran !== 'petugas') {
    if ((await jumlahPetugasAktifLain(id)) === 0) {
      return NextResponse.json({ error: 'Harus ada minimal satu petugas aktif.' }, { status: 400 });
    }
  }

  try {
    await query('UPDATE users SET nama = ?, email = ?, peran = ?, divisi = ? WHERE id = ?', [
      d.nama, d.email, d.peran, divisi, id,
    ]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email sudah dipakai akun lain.' }, { status: 409 });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}

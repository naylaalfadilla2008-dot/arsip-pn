import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { firstError, petugasCreateSchema } from '@/lib/validators';

export async function POST(req) {
  const { error } = await apiUser(['petugas']);
  if (error) return error;

  const parsed = petugasCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const d = parsed.data;
  const divisi = d.peran === 'kepala_divisi' ? d.divisi : null;
  const hash = await bcrypt.hash(d.password, 10);

  try {
    const res = await query(
      `INSERT INTO users (nama, email, password, peran, divisi, status, wajib_ganti_password)
       VALUES (?, ?, ?, ?, ?, 'aktif', 1)`,
      [d.nama, d.email, hash, d.peran, divisi]
    );
    return NextResponse.json({ ok: true, id: res.insertId }, { status: 201 });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 409 });
    }
    throw e;
  }
}

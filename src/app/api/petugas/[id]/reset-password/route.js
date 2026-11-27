import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { buatPasswordSementara } from '@/lib/password';
import { cariAkun } from '@/lib/petugas';

export async function POST(_req, { params }) {
  const { user, error } = await apiUser(['petugas']);
  if (error) return error;

  const id = Number(params.id);
  const target = await cariAkun(id);
  if (!target) return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
  if (target.id === user.id) {
    return NextResponse.json(
      { error: 'Untuk mengganti password sendiri, gunakan menu Profil Saya.' },
      { status: 400 }
    );
  }

  const sementara = buatPasswordSementara();
  const hash = await bcrypt.hash(sementara, 10);
  await query('UPDATE users SET password = ?, wajib_ganti_password = 1 WHERE id = ?', [hash, id]);

  // Password sementara hanya ditampilkan sekali ini; tidak disimpan dalam bentuk asli.
  return NextResponse.json({ ok: true, password: sementara }, { headers: { 'Cache-Control': 'no-store' } });
}

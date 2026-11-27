import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { firstError, gantiPasswordSchema } from '@/lib/validators';

export async function POST(req) {
  const { user, error } = await apiUser(null, { skipForceChange: true });
  if (error) return error;

  const parsed = gantiPasswordSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { password_lama, password_baru } = parsed.data;

  const [row] = await query('SELECT password FROM users WHERE id = ?', [user.id]);
  const cocok = await bcrypt.compare(password_lama, row.password);
  if (!cocok) return NextResponse.json({ error: 'Password lama salah.' }, { status: 400 });

  const hash = await bcrypt.hash(password_baru, 10);
  await query('UPDATE users SET password = ?, wajib_ganti_password = 0 WHERE id = ?', [hash, user.id]);
  return NextResponse.json({ ok: true });
}

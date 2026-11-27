import { NextResponse } from 'next/server';
import { apiUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { firstError, profilSchema } from '@/lib/validators';

export async function PATCH(req) {
  const { user, error } = await apiUser(null, { skipForceChange: true });
  if (error) return error;

  const parsed = profilSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const { nama, email } = parsed.data;

  try {
    await query('UPDATE users SET nama = ?, email = ? WHERE id = ?', [nama, email, user.id]);
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Email sudah dipakai akun lain.' }, { status: 409 });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { query } from './db';
import { COOKIE_NAME, verifySession } from './session';

/**
 * Pengguna yang sedang login, dibaca ulang dari database setiap permintaan
 * sehingga akun yang dinonaktifkan langsung kehilangan akses.
 */
export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySession(token);
  if (!session?.uid) return null;

  const rows = await query(
    `SELECT id, nama, email, peran, divisi, status, wajib_ganti_password
       FROM users WHERE id = ? LIMIT 1`,
    [session.uid]
  );
  const user = rows[0];
  if (!user || user.status !== 'aktif') return null;
  return user;
}

/**
 * Untuk halaman (server component).
 * Akun yang wajib ganti password dipaksa ke /profil, kecuali skipForceChange: true.
 */
export async function requireUser(roles, { skipForceChange = false } = {}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.wajib_ganti_password && !skipForceChange) redirect('/profil');
  if (roles && !roles.includes(user.peran)) redirect('/dashboard');
  return user;
}

/** Untuk API route. Mengembalikan { user } atau { error: Response }. */
export async function apiUser(roles, { skipForceChange = false } = {}) {
  const user = await getCurrentUser();
  const tolak = (pesan, status) => ({ error: NextResponse.json({ error: pesan }, { status }) });
  if (!user) return tolak('Belum login.', 401);
  if (user.wajib_ganti_password && !skipForceChange) {
    return tolak('Anda wajib mengganti password terlebih dahulu.', 403);
  }
  if (roles && !roles.includes(user.peran)) return tolak('Anda tidak memiliki akses.', 403);
  return { user };
}

export function labelPeran(user) {
  return user.peran === 'petugas' ? 'Petugas' : `Kepala Divisi ${user.divisi}`;
}

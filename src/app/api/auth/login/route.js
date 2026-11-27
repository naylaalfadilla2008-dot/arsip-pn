import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '@/lib/db';
import { COOKIE_NAME, signSession } from '@/lib/session';
import { cekBatas, catatGagal, hapusCatatan } from '@/lib/ratelimit';

// Hash palsu: waktu respons tetap mirip walau email tidak terdaftar
const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 10);

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(150),
  password: z.string().min(1).max(200),
  remember: z.boolean().optional(),
});

const GAGAL = 'Email atau password salah, atau akun tidak aktif.';
const MAKS_PER_EMAIL = 5; // gagal berturut-turut untuk satu email dari satu alamat
const MAKS_PER_IP = 20;   // gagal dari satu alamat, email apa pun

function alamatIp(req) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'lokal'
  );
}

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Email atau password tidak valid.' }, { status: 400 });
  }
  const { email, password, remember = false } = parsed.data;

  // batasi percobaan gagal berulang (anti tebak-tebakan password)
  const ip = alamatIp(req);
  const kEmail = `e|${ip}|${email}`;
  const kIp = `i|${ip}`;
  const b1 = cekBatas(kEmail, MAKS_PER_EMAIL);
  const b2 = cekBatas(kIp, MAKS_PER_IP);
  const blok = b1.diblokir ? b1 : b2.diblokir ? b2 : null;
  if (blok) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil(blok.detik / 60)} menit.` },
      { status: 429, headers: { 'Retry-After': String(blok.detik) } }
    );
  }

  const rows = await query(
    'SELECT id, password, status FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  const user = rows[0];
  const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  if (!user || !passwordOk || user.status !== 'aktif') {
    catatGagal(kEmail);
    catatGagal(kIp);
    return NextResponse.json({ error: GAGAL }, { status: 401 });
  }
  hapusCatatan(kEmail);

  const token = await signSession({ uid: user.id }, remember);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}), // tanpa maxAge = hilang saat browser ditutup
  });
  return res;
}

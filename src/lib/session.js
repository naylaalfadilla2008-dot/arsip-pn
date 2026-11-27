// Aman dipakai di middleware (Edge) -- jangan import next/headers atau mysql di sini.
import { SignJWT, jwtVerify } from 'jose';

export const COOKIE_NAME = 'arsip_session';

function secretKey() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error('SESSION_SECRET belum diisi atau kurang dari 32 karakter (lihat .env.example)');
  }
  return new TextEncoder().encode(s);
}

export async function signSession(payload, remember = false) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(remember ? '30d' : '8h')
    .sign(secretKey());
}

export async function verifySession(token) {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload;
  } catch {
    return null;
  }
}

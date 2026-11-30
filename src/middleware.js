import { NextResponse } from 'next/server';
import { COOKIE_NAME, verifySession } from '@/lib/session';

// Lapisan pertama: tanpa sesi valid -> ke /login. Pengecekan peran & status akun
// dilakukan lagi di server (requireUser) pada tiap halaman / API.
export async function middleware(req) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    if (req.nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Belum login.' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!login|api/auth|_next/static|_next/image|favicon.ico|icon.svg).*)'],
};

import { NextResponse } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/session";

export async function middleware(req) {
  const { pathname } = req.nextUrl;

  // Aset statis dan file publik tidak perlu pemeriksaan sesi.
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname === "/icon.svg" ||
    pathname.startsWith("/uploads")
  ) {
    return NextResponse.next();
  }

  // Halaman login boleh dibuka tanpa harus memiliki sesi.
  if (pathname === "/login") {
    return NextResponse.next();
  }

  // API login harus bisa diakses sebelum pengguna memiliki sesi.
  if (pathname === "/api/auth/login") {
    return NextResponse.next();
  }

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Belum login." }, { status: 401 });
    }

    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};

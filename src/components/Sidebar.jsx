"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// Ikon garis sederhana (gaya Lucide, lisensi ISC)
const IKON = {
  "/dashboard": (
    <>
      <rect width="7" height="9" x="3" y="3" rx="1" />
      <rect width="7" height="5" x="14" y="3" rx="1" />
      <rect width="7" height="9" x="14" y="12" rx="1" />
      <rect width="7" height="5" x="3" y="16" rx="1" />
    </>
  ),
  "/surat-masuk": (
    <>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </>
  ),
  "/surat-keluar": (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
  "/arsip": (
    <>
      <rect width="20" height="5" x="2" y="3" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </>
  ),
  "/petugas": (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  "/profil": (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
};

function Ikon({ name, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {IKON[name]}
    </svg>
  );
}

// Setiap menu punya warna sendiri (sama dengan warna label di halaman terkait)
const WARNA = {
  "/dashboard": {
    tile: "bg-indigo-100 text-indigo-700",
    aktif: "bg-indigo-50",
    bar: "bg-indigo-600",
  },
  "/surat-masuk": {
    tile: "bg-aqua-100 text-aqua-700",
    aktif: "bg-aqua-50",
    bar: "bg-aqua-500",
  },
  "/surat-keluar": {
    tile: "bg-coral-100 text-coral-700",
    aktif: "bg-coral-50",
    bar: "bg-coral-500",
  },
  "/arsip": {
    tile: "bg-violet-100 text-violet-700",
    aktif: "bg-violet-50",
    bar: "bg-violet-500",
  },
  "/petugas": {
    tile: "bg-sun-100 text-sun-700",
    aktif: "bg-sun-50",
    bar: "bg-sun-500",
  },
  "/profil": {
    tile: "bg-slate-100 text-slate-600",
    aktif: "bg-slate-100",
    bar: "bg-slate-500",
  },
};

export default function Sidebar({ user, menu }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <span className="flex-1 bg-aqua-400" />
        <span className="flex-1 bg-coral-400" />
        <span className="flex-1 bg-sun-400" />
        <span className="flex-1 bg-violet-400" />
        <span className="flex-1 bg-indigo-500" />
      </div>

      <div className="flex items-center gap-3 px-5 py-4 md:py-6">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-indigo-600 text-white">
          <Ikon name="/arsip" />
        </span>
        <div className="min-w-0">
          <div className="font-serif text-lg font-semibold leading-tight text-slate-900">
            Arsip Surat
          </div>
          <div className="truncate text-xs text-slate-500">
            PT. NS Prime Indonesia
          </div>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto">
        {menu.map((m) => {
          const aktif =
            pathname === m.href || pathname.startsWith(m.href + "/");
          const w = WARNA[m.href] ?? WARNA["/profil"];
          return (
            <Link
              key={m.href}
              href={m.href}
              aria-current={aktif ? "page" : undefined}
              className={`relative flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                aktif
                  ? `${w.aktif} text-slate-900`
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {aktif && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-2 left-0 top-2 w-1 rounded-full ${w.bar}`}
                />
              )}
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${w.tile}`}
              >
                <Ikon name={m.href} />
              </span>
              {m.label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-slate-200 p-4 md:block">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-600 font-serif text-sm font-semibold text-white">
            {user.nama.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-slate-900">
              {user.nama}
            </div>
            <div className="truncate text-xs text-slate-500">{user.label}</div>
          </div>
        </div>
        <button onClick={logout} className="btn-secondary w-full">
          Keluar
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 md:hidden">
        <span className="truncate text-xs text-slate-500">{user.nama}</span>
        <button
          onClick={logout}
          className="text-xs font-medium text-indigo-700"
        >
          Keluar
        </button>
      </div>
    </aside>
  );
}

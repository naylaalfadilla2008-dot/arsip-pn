import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Masuk — Arsip Surat' };

// Lima map arsip berwarna bertumpuk, masing-masing mewakili satu bagian aplikasi.
// [warna, posisi atas map, posisi tab]
const MAP = [
  ['#2CC3D5', 0, 56],    // aqua   : surat masuk
  ['#8F78FF', 52, 200],  // violet : arsip
  ['#FFC93C', 104, 344], // kuning : disposisi
  ['#FF7A66', 156, 120], // coral  : surat keluar
  ['#FFFFFF', 208, 270], // putih  : map depan
];

function TumpukanMap() {
  return (
    <svg viewBox="0 0 520 330" preserveAspectRatio="xMidYMax meet" className="mx-auto block w-full max-w-lg" aria-hidden="true">
      {MAP.map(([warna, y, tab]) => (
        <g key={warna}>
          <rect x={tab} y={y} width="124" height="54" rx="12" fill={warna} />
          <rect x="24" y={y + 26} width="472" height="320" rx="16" fill={warna} />
          <rect x="40" y={y + 26} width="440" height="3" rx="1.5" fill="#141A47" opacity="0.14" />
        </g>
      ))}
      {/* label di map paling depan */}
      <rect x="56" y="262" width="156" height="46" rx="8" fill="#EEF1FF" />
      <rect x="72" y="276" width="92" height="8" rx="4" fill="#2339B0" />
      <rect x="72" y="292" width="62" height="6" rx="3" fill="#8FA2FF" />
    </svg>
  );
}

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/dashboard');

  return (
    <div className="grid min-h-screen md:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden flex-col overflow-hidden bg-indigo-700 text-white md:flex">
        <span aria-hidden="true" className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-white/10" />
        <span aria-hidden="true" className="absolute right-16 top-24 h-12 w-12 rounded-full bg-sun-400" />

        <div className="relative p-12 pb-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-indigo-700">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="20" height="5" x="2" y="3" rx="1" />
                <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
                <path d="M10 12h4" />
              </svg>
            </span>
            <span className="font-serif text-lg font-semibold">PT. NS Prime Indonesia</span>
          </div>

          <h1 className="mt-14 max-w-md font-serif text-4xl font-semibold leading-tight text-white">
            Surat masuk dan surat keluar, tercatat rapi di satu tempat.
          </h1>
          <p className="mt-4 max-w-md text-white/75">
            Catat surat, lampirkan berkasnya, teruskan ke kepala divisi, dan temukan kembali kapan saja.
          </p>
        </div>

        <div className="relative mt-auto px-12">
          <TumpukanMap />
        </div>
      </aside>

      <main className="flex flex-col bg-white">
        <div className="flex h-1.5 w-full" aria-hidden="true">
          <span className="flex-1 bg-aqua-400" />
          <span className="flex-1 bg-coral-400" />
          <span className="flex-1 bg-sun-400" />
          <span className="flex-1 bg-violet-400" />
          <span className="flex-1 bg-indigo-500" />
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3 md:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-600 text-white">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="5" x="2" y="3" rx="1" />
                  <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
                  <path d="M10 12h4" />
                </svg>
              </span>
              <span className="font-serif text-lg font-semibold text-slate-900">PT. NS Prime Indonesia</span>
            </div>
            <h2 className="font-serif text-3xl font-semibold text-slate-900">Selamat datang</h2>
            <p className="mb-8 mt-1 text-sm text-slate-500">Masuk dengan akun petugas atau kepala divisi.</p>
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}

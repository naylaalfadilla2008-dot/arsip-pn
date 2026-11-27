import Link from 'next/link';

const GARIS = {
  indigo: 'border-t-indigo-500',
  aqua: 'border-t-aqua-400',
  coral: 'border-t-coral-400',
  violet: 'border-t-violet-400',
  sun: 'border-t-sun-400',
};

/**
 * Satu sel statistik; garis atas berwarna menunjukkan kategorinya. Dipakai di dalam <StatStrip>.
 * Bila `href` diisi, seluruh kartu menjadi tautan ke halaman yang sesuai.
 */
export default function StatCard({ label, value, hint, warna = 'indigo', href }) {
  const dasar = `block border-t-4 bg-white px-5 py-4 ${GARIS[warna]}`;
  const angka = (
    <div className="mt-1 font-serif text-3xl font-semibold text-slate-900">
      {Number(value).toLocaleString('id-ID')}
    </div>
  );
  const catatan = hint && <div className="mt-1 text-xs text-slate-400">{hint}</div>;

  if (!href) {
    return (
      <div className={dasar}>
        <div className="text-sm text-slate-500">{label}</div>
        {angka}
        {catatan}
      </div>
    );
  }

  return (
    <Link href={href} className={`group ${dasar} transition hover:bg-slate-50`} aria-label={`${label}: ${value}. Buka daftar.`}>
      <div className="flex items-start justify-between gap-2 text-sm text-slate-500">
        <span>{label}</span>
        <span aria-hidden="true" className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-700">→</span>
      </div>
      {angka}
      {catatan}
    </Link>
  );
}

import Link from 'next/link';

// Muncul untuk alamat yang tidak ada, atau data yang tidak boleh diakses pengguna ini.
export default function NotFound() {
  return (
    <div className="card max-w-lg">
      <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-slate-500">
        Alamat yang Anda buka tidak ada, atau Anda tidak memiliki akses ke data tersebut.
      </p>
      <Link href="/dashboard" className="btn-primary mt-5">Kembali ke dashboard</Link>
    </div>
  );
}

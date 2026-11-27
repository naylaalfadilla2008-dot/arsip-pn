'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-[60vh] place-items-center p-6">
      <div className="max-w-md text-center">
        <h1 className="font-serif text-3xl font-semibold">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-slate-500">
          Halaman tidak dapat ditampilkan. Coba muat ulang. Bila terus berulang, hubungi petugas pengelola sistem.
        </p>
        {error?.digest && <p className="mt-2 text-xs text-slate-400">Kode kesalahan: {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => reset()} className="btn-primary">Coba lagi</button>
          <a href="/dashboard" className="btn-secondary">Ke dashboard</a>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { waktuIndo } from '@/lib/format';

const JEDA = 30000; // cek ulang tiap 30 detik

export default function NotifikasiKadiv() {
  const pathname = usePathname();
  const [data, setData] = useState({ uid: null, jumlah: 0, items: [] });
  const [buka, setBuka] = useState(false);
  const terakhir = useRef(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch('/api/notifikasi', { cache: 'no-store' });
      if (!res.ok) return;
      const d = await res.json();
      setData(d);

      const dulu = terakhir.current;
      terakhir.current = d.jumlah;
      const kunci = `notif-popup-${d.uid}`;
      let sudahTampil = false;
      try { sudahTampil = sessionStorage.getItem(kunci) === '1'; } catch { /* abaikan */ }

      // pop-up otomatis: sekali per sesi browser, dan setiap ada surat baru masuk
      const baru = dulu === null ? !sudahTampil : d.jumlah > dulu;
      if (d.jumlah > 0 && baru) {
        setBuka(true);
        try { sessionStorage.setItem(kunci, '1'); } catch { /* abaikan */ }
      }
    } catch { /* jaringan putus: coba lagi pada siklus berikutnya */ }
  }, []);

  useEffect(() => { muat(); }, [pathname, muat]);
  useEffect(() => {
    const t = setInterval(muat, JEDA);
    return () => clearInterval(t);
  }, [muat]);

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button
          onClick={() => setBuka(true)}
          className="relative rounded-full border border-slate-200 bg-white p-2 text-lg leading-none shadow-sm hover:bg-slate-50"
          aria-label={`Notifikasi, ${data.jumlah} surat belum dibaca`}
        >
          🔔
          {data.jumlah > 0 && (
            <span className="absolute -right-1 -top-1 min-w-[1.25rem] rounded-full bg-red-600 px-1 text-center text-xs font-semibold text-white">
              {data.jumlah}
            </span>
          )}
        </button>
      </div>

      {buka && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-24" onClick={() => setBuka(false)}>
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold">
              {data.jumlah > 0 ? `${data.jumlah} surat masuk belum dibaca` : 'Tidak ada surat belum dibaca'}
            </h3>
            {data.items.length > 0 && (
              <ul className="mt-3 divide-y divide-slate-100">
                {data.items.map((it) => (
                  <li key={it.id} className="py-2">
                    <Link href={`/surat-masuk/${it.id}`} onClick={() => setBuka(false)} className="block hover:bg-slate-50">
                      <div className="text-sm font-medium text-indigo-700">{it.perihal}</div>
                      <div className="text-xs text-slate-500">
                        {it.nomor_surat} · dari {it.pengirim} · {waktuIndo(it.tanggal_disposisi)}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {data.jumlah > data.items.length && (
              <p className="mt-2 text-xs text-slate-500">dan {data.jumlah - data.items.length} surat lainnya.</p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <Link href="/surat-masuk" onClick={() => setBuka(false)} className="btn-secondary">Semua surat masuk</Link>
              <button onClick={() => setBuka(false)} className="btn-primary">Tutup</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

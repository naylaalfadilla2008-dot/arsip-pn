'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RowActions({ u, isSelf }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sementara, setSementara] = useState(null);
  const [tersalin, setTersalin] = useState(false);

  async function panggil(url, body) {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { alert(data.error || 'Terjadi kesalahan.'); return null; }
      return data;
    } catch {
      alert('Tidak dapat terhubung ke server.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function ubahStatus() {
    const next = u.status === 'aktif' ? 'nonaktif' : 'aktif';
    const pesan = next === 'nonaktif'
      ? `Nonaktifkan akun ${u.nama}? Akun ini tidak akan bisa login.`
      : `Aktifkan kembali akun ${u.nama}?`;
    if (!confirm(pesan)) return;
    if (await panggil(`/api/petugas/${u.id}/status`, { status: next })) router.refresh();
  }

  async function resetPassword() {
    if (!confirm(`Reset password ${u.nama}? Password lama langsung tidak berlaku.`)) return;
    const data = await panggil(`/api/petugas/${u.id}/reset-password`);
    if (data) { setTersalin(false); setSementara(data.password); router.refresh(); }
  }

  async function salin() {
    try { await navigator.clipboard.writeText(sementara); setTersalin(true); } catch { /* abaikan */ }
  }

  return (
    <div className="flex justify-end gap-3 whitespace-nowrap text-sm">
      <Link href={`/petugas/${u.id}/ubah`} className="font-medium text-indigo-700 hover:underline">Ubah</Link>
      {!isSelf && (
        <>
          <button disabled={busy} onClick={resetPassword} className="font-medium text-amber-700 hover:underline disabled:opacity-50">Reset Password</button>
          <button disabled={busy} onClick={ubahStatus} className={`font-medium hover:underline disabled:opacity-50 ${u.status === 'aktif' ? 'text-red-600' : 'text-green-700'}`}>
            {u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
          </button>
        </>
      )}

      {sementara && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 text-slate-800">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold">Password sementara</h3>
            <p className="mt-1 text-sm text-slate-500">
              Untuk <b>{u.nama}</b>. Berikan kepada yang bersangkutan. Password ini hanya ditampilkan sekali
              dan wajib diganti saat login.
            </p>
            <div className="mt-4 select-all rounded-lg bg-slate-100 px-3 py-3 text-center font-mono text-xl tracking-wider">
              {sementara}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={salin} className="btn-secondary">{tersalin ? 'Tersalin ✓' : 'Salin'}</button>
              <button onClick={() => setSementara(null)} className="btn-primary">Selesai</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

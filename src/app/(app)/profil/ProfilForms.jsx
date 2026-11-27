'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@/components/Alert';

async function kirim(url, method, body) {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { error: 'Tidak dapat terhubung ke server.' } };
  }
}

export default function ProfilForms({ user, wajib }) {
  const router = useRouter();

  // ---- data diri ----
  const [data, setData] = useState({ nama: user.nama, email: user.email });
  const [pesanData, setPesanData] = useState(null);
  const [busyData, setBusyData] = useState(false);

  async function simpanData(e) {
    e.preventDefault();
    setPesanData(null);
    setBusyData(true);
    const r = await kirim('/api/profil', 'PATCH', data);
    setBusyData(false);
    if (r.ok) {
      setPesanData({ type: 'success', text: 'Data diri berhasil disimpan.' });
      router.refresh();
    } else {
      setPesanData({ type: 'error', text: r.data.error || 'Gagal menyimpan.' });
    }
  }

  // ---- password ----
  const kosong = { password_lama: '', password_baru: '', konfirmasi: '' };
  const [pw, setPw] = useState(kosong);
  const [pesanPw, setPesanPw] = useState(null);
  const [busyPw, setBusyPw] = useState(false);

  async function gantiPassword(e) {
    e.preventDefault();
    setPesanPw(null);
    setBusyPw(true);
    const r = await kirim('/api/profil/password', 'POST', pw);
    setBusyPw(false);
    if (!r.ok) {
      setPesanPw({ type: 'error', text: r.data.error || 'Gagal mengganti password.' });
      return;
    }
    setPw(kosong);
    if (wajib) {
      router.replace('/dashboard');
      router.refresh();
    } else {
      setPesanPw({ type: 'success', text: 'Password berhasil diganti.' });
    }
  }

  return (
    <>
      <form onSubmit={simpanData} className="card space-y-4">
        <h2 className="font-semibold">Data Diri</h2>
        <Alert type={pesanData?.type}>{pesanData?.text}</Alert>
        <div>
          <label htmlFor="nama" className="mb-1 block text-sm font-medium">Nama</label>
          <input id="nama" required className="input" value={data.nama}
            onChange={(e) => setData({ ...data, nama: e.target.value })} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
          <input id="email" type="email" required className="input" value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })} />
        </div>
        <button className="btn-primary" disabled={busyData}>{busyData ? 'Menyimpan…' : 'Simpan'}</button>
      </form>

      <form onSubmit={gantiPassword} className="card space-y-4">
        <h2 className="font-semibold">Ganti Password</h2>
        <Alert type={pesanPw?.type}>{pesanPw?.text}</Alert>
        <div>
          <label htmlFor="lama" className="mb-1 block text-sm font-medium">Password lama</label>
          <input id="lama" type="password" autoComplete="current-password" required className="input"
            value={pw.password_lama} onChange={(e) => setPw({ ...pw, password_lama: e.target.value })} />
        </div>
        <div>
          <label htmlFor="baru" className="mb-1 block text-sm font-medium">Password baru</label>
          <input id="baru" type="password" autoComplete="new-password" required className="input"
            value={pw.password_baru} onChange={(e) => setPw({ ...pw, password_baru: e.target.value })} />
          <p className="mt-1 text-xs text-slate-500">Minimal 8 karakter, mengandung huruf dan angka.</p>
        </div>
        <div>
          <label htmlFor="konf" className="mb-1 block text-sm font-medium">Ulangi password baru</label>
          <input id="konf" type="password" autoComplete="new-password" required className="input"
            value={pw.konfirmasi} onChange={(e) => setPw({ ...pw, konfirmasi: e.target.value })} />
        </div>
        <button className="btn-primary" disabled={busyPw}>{busyPw ? 'Menyimpan…' : 'Ganti Password'}</button>
      </form>
    </>
  );
}

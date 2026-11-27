'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Alert from '@/components/Alert';
import { DIVISI } from '@/lib/constants';

function buatPassword() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  const angka = '23456789';
  const semua = huruf + angka;
  const acak = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
  const chars = [huruf[acak(huruf.length)], angka[acak(angka.length)]];
  while (chars.length < 10) chars.push(semua[acak(semua.length)]);
  return chars.sort(() => acak(3) - 1).join('');
}

/** mode: 'baru' | 'ubah' */
export default function PetugasForm({ mode, id, awal, isSelf = false }) {
  const router = useRouter();
  const [f, setF] = useState({
    nama: awal?.nama ?? '',
    email: awal?.email ?? '',
    peran: awal?.peran ?? 'petugas',
    divisi: awal?.divisi ?? '',
    password: '',
  });
  const [tampil, setTampil] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const body = {
      nama: f.nama,
      email: f.email,
      peran: f.peran,
      divisi: f.peran === 'kepala_divisi' ? f.divisi || null : null,
      ...(mode === 'baru' ? { password: f.password } : {}),
    };
    try {
      const res = await fetch(mode === 'baru' ? '/api/petugas' : `/api/petugas/${id}`, {
        method: mode === 'baru' ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Gagal menyimpan.'); return; }
      router.push('/petugas');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card max-w-xl space-y-4">
      <Alert>{error}</Alert>

      <div>
        <label htmlFor="nama" className="mb-1 block text-sm font-medium">Nama</label>
        <input id="nama" required className="input" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
        <input id="email" type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      </div>

      <div>
        <label htmlFor="peran" className="mb-1 block text-sm font-medium">Peran</label>
        <select id="peran" className="input" value={f.peran} disabled={isSelf}
          onChange={(e) => setF({ ...f, peran: e.target.value })}>
          <option value="petugas">Petugas</option>
          <option value="kepala_divisi">Kepala Divisi</option>
        </select>
        {isSelf && <p className="mt-1 text-xs text-slate-500">Peran akun Anda sendiri tidak dapat diubah.</p>}
      </div>

      {f.peran === 'kepala_divisi' && (
        <div>
          <label htmlFor="divisi" className="mb-1 block text-sm font-medium">Divisi</label>
          <select id="divisi" required className="input" value={f.divisi} onChange={(e) => setF({ ...f, divisi: e.target.value })}>
            <option value="">— pilih divisi —</option>
            {DIVISI.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      )}

      {mode === 'baru' && (
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">Password sementara</label>
          <div className="flex gap-2">
            <input id="password" required className="input font-mono" type={tampil ? 'text' : 'password'}
              autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <button type="button" className="btn-secondary shrink-0" onClick={() => setTampil(!tampil)}>{tampil ? 'Sembunyikan' : 'Tampilkan'}</button>
            <button type="button" className="btn-secondary shrink-0" onClick={() => { setF({ ...f, password: buatPassword() }); setTampil(true); }}>Buat otomatis</button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Minimal 8 karakter, huruf dan angka. Pengguna wajib menggantinya saat login pertama.
          </p>
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <button className="btn-primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
        <Link href="/petugas" className="btn-secondary">Batal</Link>
      </div>
    </form>
  );
}

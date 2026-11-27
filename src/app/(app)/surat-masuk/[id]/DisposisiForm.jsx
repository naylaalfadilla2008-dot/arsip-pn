'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Alert from '@/components/Alert';

export default function DisposisiForm({ suratId, opsi }) {
  const router = useRouter();
  const [pilih, setPilih] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setError('');
    const nama = opsi.find((o) => String(o.id) === pilih);
    if (!nama || !confirm(`Disposisikan surat ini kepada ${nama.nama} (${nama.divisi})?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/surat-masuk/${suratId}/disposisi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kepala_divisi_id: Number(pilih) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Gagal mendisposisikan.'); return; }
      setPilih('');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={kirim} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      <Alert>{error}</Alert>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="kadiv" className="mb-1 block text-sm font-medium">Teruskan kepada Kepala Divisi</label>
          <select id="kadiv" className="input" value={pilih} onChange={(e) => setPilih(e.target.value)}>
            <option value="">— pilih kepala divisi —</option>
            {opsi.map((o) => (
              <option key={o.id} value={o.id}>{o.divisi} — {o.nama}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary" disabled={busy || !pilih}>{busy ? 'Mengirim…' : 'Disposisikan'}</button>
      </div>
    </form>
  );
}

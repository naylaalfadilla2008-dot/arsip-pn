'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HapusSuratButton({ url, nama }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function hapus() {
    if (!confirm(`Hapus surat ${nama || ''}? Tindakan ini tidak dapat dibatalkan.`.trim())) return;
    setBusy(true);
    try {
      const res = await fetch(url, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { alert(data.error || 'Gagal menghapus surat.'); return; }
      router.refresh();
    } catch {
      alert('Tidak dapat terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={hapus}
      className="ml-3 font-medium text-red-600 hover:underline disabled:opacity-50"
    >
      {busy ? 'Menghapus…' : 'Hapus'}
    </button>
  );
}

import { requireUser } from '@/lib/auth';
import SuratMasukForm from '../SuratMasukForm';

export const metadata = { title: 'Tambah Surat Masuk — Arsip Surat' };

export default async function TambahSuratMasukPage() {
  await requireUser(['petugas']);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Tambah Surat Masuk</h1>
      <SuratMasukForm mode="baru" />
    </div>
  );
}

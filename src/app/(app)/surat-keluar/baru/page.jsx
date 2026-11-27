import { requireUser } from '@/lib/auth';
import SuratKeluarForm from '../SuratKeluarForm';

export const metadata = { title: 'Tambah Surat Keluar — Arsip Surat' };

export default async function TambahSuratKeluarPage() {
  await requireUser(['petugas']);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Tambah Surat Keluar</h1>
      <SuratKeluarForm mode="baru" />
    </div>
  );
}

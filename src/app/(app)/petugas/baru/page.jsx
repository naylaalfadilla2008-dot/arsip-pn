import { requireUser } from '@/lib/auth';
import PetugasForm from '../PetugasForm';

export const metadata = { title: 'Tambah Akun — Arsip Surat' };

export default async function TambahAkunPage() {
  await requireUser(['petugas']);
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Tambah Akun</h1>
      <PetugasForm mode="baru" />
    </div>
  );
}

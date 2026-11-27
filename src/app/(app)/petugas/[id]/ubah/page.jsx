import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { cariAkun } from '@/lib/petugas';
import PetugasForm from '../../PetugasForm';

export const metadata = { title: 'Ubah Akun — Arsip Surat' };

export default async function UbahAkunPage({ params }) {
  const me = await requireUser(['petugas']);
  const akun = await cariAkun(Number(params.id));
  if (!akun) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Ubah Akun</h1>
      <PetugasForm
        mode="ubah"
        id={akun.id}
        isSelf={akun.id === me.id}
        awal={{ nama: akun.nama, email: akun.email, peran: akun.peran, divisi: akun.divisi }}
      />
    </div>
  );
}

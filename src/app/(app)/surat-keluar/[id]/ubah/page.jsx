import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { ambilDivisi } from '@/lib/surat-keluar';
import SuratKeluarForm from '../../SuratKeluarForm';

export const metadata = { title: 'Ubah Surat Keluar — Arsip Surat' };

export default async function UbahSuratKeluarPage({ params }) {
  await requireUser(['petugas']);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [s] = await query(
    `SELECT id, nomor_surat, tanggal_surat, tujuan, perihal, keterangan, berkas_lampiran
       FROM surat_keluar WHERE id = ?`,
    [id]
  );
  if (!s) notFound();
  const divisi = await ambilDivisi(id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Ubah Surat Keluar</h1>
      <SuratKeluarForm
        mode="ubah"
        id={s.id}
        adaLampiran={Boolean(s.berkas_lampiran)}
        awal={{
          nomor_surat: s.nomor_surat,
          tanggal_surat: s.tanggal_surat,
          tujuan: s.tujuan,
          perihal: s.perihal,
          keterangan: s.keterangan ?? '',
          divisi,
        }}
      />
    </div>
  );
}

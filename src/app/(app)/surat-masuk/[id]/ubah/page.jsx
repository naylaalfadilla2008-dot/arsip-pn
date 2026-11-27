import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import SuratMasukForm from '../../SuratMasukForm';

export const metadata = { title: 'Ubah Surat Masuk — Arsip Surat' };

export default async function UbahSuratMasukPage({ params }) {
  await requireUser(['petugas']);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [s] = await query(
    `SELECT id, nomor_surat, tanggal_surat, tanggal_diterima, pengirim, perihal, keterangan, berkas_lampiran
       FROM surat_masuk WHERE id = ?`,
    [id]
  );
  if (!s) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Ubah Surat Masuk</h1>
      <SuratMasukForm
        mode="ubah"
        id={s.id}
        adaLampiran={Boolean(s.berkas_lampiran)}
        awal={{
          nomor_surat: s.nomor_surat,
          tanggal_surat: s.tanggal_surat,
          tanggal_diterima: s.tanggal_diterima,
          pengirim: s.pengirim,
          perihal: s.perihal,
          keterangan: s.keterangan ?? '',
        }}
      />
    </div>
  );
}

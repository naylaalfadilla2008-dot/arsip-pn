import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { tglIndo, waktuIndo } from '@/lib/format';
import { daftarKadivAktif } from '@/lib/disposisi';
import Alert from '@/components/Alert';
import DisposisiForm from './DisposisiForm';

export const metadata = { title: 'Detail Surat Masuk — Arsip Surat' };

function Baris({ label, children }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm sm:col-span-2">{children}</dd>
    </div>
  );
}

export default async function DetailSuratMasukPage({ params, searchParams }) {
  const user = await requireUser();
  const kadiv = user.peran === 'kepala_divisi';
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [s] = await query(
    `SELECT sm.*, u.nama AS pencatat
       FROM surat_masuk sm JOIN users u ON u.id = sm.dicatat_oleh
      WHERE sm.id = ?`,
    [id]
  );
  if (!s) notFound();

  if (kadiv) {
    // hanya surat yang didisposisikan kepadanya; membuka detail = menandai sudah dibaca
    const [ok] = await query(
      'SELECT id FROM disposisi WHERE surat_masuk_id = ? AND kepala_divisi_id = ?',
      [id, user.id]
    );
    if (!ok) notFound();
    await query(
      `UPDATE disposisi SET status_baca = 'sudah_dibaca', dibaca_pada = NOW()
        WHERE surat_masuk_id = ? AND kepala_divisi_id = ? AND status_baca = 'belum_dibaca'`,
      [id, user.id]
    );
  }

  const disposisi = kadiv
    ? []
    : await query(
        `SELECT d.status_baca, d.tanggal_disposisi, d.dibaca_pada, k.nama, k.divisi
           FROM disposisi d JOIN users k ON k.id = d.kepala_divisi_id
          WHERE d.surat_masuk_id = ? ORDER BY d.tanggal_disposisi`,
        [id]
      );

  const opsiKadiv = kadiv ? [] : await daftarKadivAktif(id);

  const baruDisimpan = !kadiv && searchParams?.baru === '1';
  const sorotDisposisi = baruDisimpan && disposisi.length === 0;

  const ext = s.berkas_lampiran?.split('.').pop();
  const gambar = ext === 'jpg' || ext === 'png';

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/surat-masuk" className="text-sm text-slate-500 hover:underline">← Daftar Surat Masuk</Link>
          <h1 className="mt-1 text-2xl font-semibold">{s.perihal}</h1>
        </div>
        {!kadiv && <Link href={`/surat-masuk/${s.id}/ubah`} className="btn-secondary">Ubah</Link>}
      </div>

      {baruDisimpan && (
        <div className="mb-4">
          <Alert type="success">
            Surat berhasil disimpan.
            {disposisi.length === 0 && ' Untuk meneruskannya ke kepala divisi, gunakan bagian Disposisi di bawah.'}
          </Alert>
        </div>
      )}

      <div className="card">
        <dl className="divide-y divide-slate-100">
          <Baris label="Nomor surat"><span className="font-medium">{s.nomor_surat}</span></Baris>
          <Baris label="Tanggal surat">{tglIndo(s.tanggal_surat)}</Baris>
          <Baris label="Tanggal diterima">{tglIndo(s.tanggal_diterima)}</Baris>
          <Baris label="Pengirim">{s.pengirim}</Baris>
          <Baris label="Perihal">{s.perihal}</Baris>
          <Baris label="Keterangan">
            {s.keterangan ? <span className="whitespace-pre-line">{s.keterangan}</span> : <span className="text-slate-400">—</span>}
          </Baris>
          <Baris label="Dicatat oleh">{s.pencatat}, {waktuIndo(s.created_at)}</Baris>
          <Baris label="Lampiran">
            {s.berkas_lampiran ? (
              <div className="space-y-3">
                <div className="flex gap-4">
                  <a href={`/api/lampiran/masuk/${s.id}`} target="_blank" rel="noreferrer" className="font-medium text-indigo-700 hover:underline">Buka</a>
                  <a href={`/api/lampiran/masuk/${s.id}?unduh=1`} className="font-medium text-indigo-700 hover:underline">Unduh</a>
                </div>
                {gambar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/lampiran/masuk/${s.id}`} alt="Lampiran surat" className="max-h-96 rounded-lg border border-slate-200" />
                )}
              </div>
            ) : (
              <span className="text-slate-400">Tidak ada lampiran</span>
            )}
          </Baris>
        </dl>
      </div>

      {!kadiv && (
        <div id="disposisi" className={`card mt-6 scroll-mt-6 ${sorotDisposisi ? 'ring-2 ring-sun-400' : ''}`}>
          <h2 className="mb-3 font-semibold">Disposisi</h2>
          {disposisi.length === 0 ? (
            <p className="text-sm text-slate-500">Surat ini belum didisposisikan.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {disposisi.map((d, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span>
                    <span className="font-medium">{d.nama}</span>{' '}
                    <span className="text-slate-500">({d.divisi}) · {waktuIndo(d.tanggal_disposisi)}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    d.status_baca === 'sudah_dibaca' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {d.status_baca === 'sudah_dibaca' ? `Dibaca ${waktuIndo(d.dibaca_pada)}` : 'Belum dibaca'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {opsiKadiv.length > 0 ? (
            <DisposisiForm suratId={s.id} opsi={opsiKadiv} />
          ) : (
            <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-500">
              Semua kepala divisi aktif sudah menerima disposisi surat ini.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

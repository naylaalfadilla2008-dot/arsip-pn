import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { tglIndo, waktuIndo } from '@/lib/format';
import { ambilDivisi, divisiBolehLihat } from '@/lib/surat-keluar';

export const metadata = { title: 'Detail Surat Keluar — Arsip Surat' };

function Baris({ label, children }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm sm:col-span-2">{children}</dd>
    </div>
  );
}

export default async function DetailSuratKeluarPage({ params }) {
  const user = await requireUser();
  const kadiv = user.peran === 'kepala_divisi';
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [s] = await query(
    `SELECT sk.*, u.nama AS pencatat
       FROM surat_keluar sk JOIN users u ON u.id = sk.dicatat_oleh
      WHERE sk.id = ?`,
    [id]
  );
  if (!s) notFound();
  if (kadiv && !(await divisiBolehLihat(id, user.divisi))) notFound();
  const divisi = await ambilDivisi(id);

  const ext = s.berkas_lampiran?.split('.').pop();
  const gambar = ext === 'jpg' || ext === 'png';

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/surat-keluar" className="text-sm text-slate-500 hover:underline">← Daftar Surat Keluar</Link>
          <h1 className="mt-1 text-2xl font-semibold">{s.perihal}</h1>
        </div>
        {!kadiv && <Link href={`/surat-keluar/${s.id}/ubah`} className="btn-secondary">Ubah</Link>}
      </div>

      <div className="card">
        <dl className="divide-y divide-slate-100">
          <Baris label="Nomor surat"><span className="font-medium">{s.nomor_surat}</span></Baris>
          <Baris label="Tanggal surat">{tglIndo(s.tanggal_surat)}</Baris>
          <Baris label="Tujuan">{s.tujuan}</Baris>
          <Baris label="Perihal">{s.perihal}</Baris>
          <Baris label="Divisi terkait">
            {divisi.length ? (
              <div className="flex flex-wrap gap-1.5">
                {divisi.map((d) => (
                  <span key={d} className="rounded-full bg-coral-100 px-2.5 py-0.5 text-xs font-medium text-coral-700">{d}</span>
                ))}
              </div>
            ) : (
              <span className="text-slate-400">Tidak ditandai untuk divisi tertentu</span>
            )}
          </Baris>
          <Baris label="Keterangan">
            {s.keterangan ? <span className="whitespace-pre-line">{s.keterangan}</span> : <span className="text-slate-400">—</span>}
          </Baris>
          <Baris label="Dicatat oleh">{s.pencatat}, {waktuIndo(s.created_at)}</Baris>
          <Baris label="Lampiran">
            {s.berkas_lampiran ? (
              <div className="space-y-3">
                <div className="flex gap-4">
                  <a href={`/api/lampiran/keluar/${s.id}`} target="_blank" rel="noreferrer" className="font-medium text-indigo-700 hover:underline">Buka</a>
                  <a href={`/api/lampiran/keluar/${s.id}?unduh=1`} className="font-medium text-indigo-700 hover:underline">Unduh</a>
                </div>
                {gambar && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/lampiran/keluar/${s.id}`} alt="Lampiran surat" className="max-h-96 rounded-lg border border-slate-200" />
                )}
              </div>
            ) : (
              <span className="text-slate-400">Tidak ada lampiran</span>
            )}
          </Baris>
        </dl>
      </div>
    </div>
  );
}

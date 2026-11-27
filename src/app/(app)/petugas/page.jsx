import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { PERAN_LABEL } from '@/lib/constants';
import RowActions from './RowActions';

export const metadata = { title: 'Manajemen Petugas — Arsip Surat' };

const PER_HALAMAN = 10;

export default async function PetugasPage({ searchParams }) {
  const me = await requireUser(['petugas']);

  const q = (searchParams.q ?? '').toString().trim();
  const peran = ['petugas', 'kepala_divisi'].includes(searchParams.peran) ? searchParams.peran : '';
  const status = ['aktif', 'nonaktif'].includes(searchParams.status) ? searchParams.status : '';
  const halaman = Math.max(1, parseInt(searchParams.page, 10) || 1);

  const where = [];
  const params = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(nama LIKE ? OR email LIKE ?)');
    params.push(like, like);
  }
  if (peran) { where.push('peran = ?'); params.push(peran); }
  if (status) { where.push('status = ?'); params.push(status); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM users ${w}`, params);
  const jumlahHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const aktif = Math.min(halaman, jumlahHalaman);
  const rows = await query(
    `SELECT id, nama, email, peran, divisi, status, wajib_ganti_password
       FROM users ${w}
      ORDER BY status ASC, peran ASC, nama ASC
      LIMIT ? OFFSET ?`,
    [...params, PER_HALAMAN, (aktif - 1) * PER_HALAMAN]
  );

  const href = (p) => {
    const sp = new URLSearchParams();
    if (q) sp.set('q', q);
    if (peran) sp.set('peran', peran);
    if (status) sp.set('status', status);
    sp.set('page', String(p));
    return `/petugas?${sp.toString()}`;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Manajemen Petugas</h1>
          <p className="text-sm text-slate-500">Kelola akun petugas dan kepala divisi. Akun tidak dihapus, hanya dinonaktifkan.</p>
        </div>
        <Link href="/petugas/baru" className="btn-primary">+ Tambah Akun</Link>
      </div>

      <form method="get" className="card mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Cari nama / email</label>
          <input name="q" defaultValue={q} className="input" placeholder="Ketik lalu Enter" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Peran</label>
          <select name="peran" defaultValue={peran} className="input">
            <option value="">Semua</option>
            <option value="petugas">Petugas</option>
            <option value="kepala_divisi">Kepala Divisi</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
          <select name="status" defaultValue={status} className="input">
            <option value="">Semua</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>
        </div>
        <button className="btn-secondary">Terapkan</button>
        <Link href="/petugas" className="btn-secondary">Reset</Link>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Peran</th>
              <th className="px-4 py-3">Divisi</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Tidak ada akun yang cocok.</td></tr>
            )}
            {rows.map((u) => (
              <tr key={u.id} className={u.status === 'nonaktif' ? 'bg-slate-50 text-slate-400' : ''}>
                <td className="px-4 py-3 font-medium">
                  {u.nama}
                  {u.id === me.id && <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-xs text-indigo-700">Anda</span>}
                  {u.wajib_ganti_password ? <div className="text-xs font-normal text-amber-600">Belum ganti password sementara</div> : null}
                </td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{PERAN_LABEL[u.peran]}</td>
                <td className="px-4 py-3">{u.divisi ?? '—'}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    u.status === 'aktif' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {u.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3"><RowActions u={{ id: u.id, nama: u.nama, status: u.status }} isSelf={u.id === me.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
        <span>{Number(total).toLocaleString('id-ID')} akun · halaman {aktif} dari {jumlahHalaman}</span>
        <div className="flex gap-2">
          {aktif > 1 && <Link href={href(aktif - 1)} className="btn-secondary">← Sebelumnya</Link>}
          {aktif < jumlahHalaman && <Link href={href(aktif + 1)} className="btn-secondary">Berikutnya →</Link>}
        </div>
      </div>
    </div>
  );
}

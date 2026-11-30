import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { tglIndo, waktuIndo } from '@/lib/format';
import StatCard from '@/components/StatCard';
import StatStrip from '@/components/StatStrip';

export const metadata = { title: 'Dashboard — Arsip Surat' };

export default async function DashboardPage() {
  const user = await requireUser();
  return user.peran === 'petugas' ? <DashboardPetugas user={user} /> : <DashboardKepalaDivisi user={user} />;
}

function Judul({ judul, sub }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-semibold">{judul}</h1>
      <p className="mt-1 text-sm text-slate-500">{sub}</p>
    </div>
  );
}

async function DashboardPetugas({ user }) {
  const awal = "date_trunc('month', CURRENT_DATE)::date";
  const [r] = await query(`
    SELECT
      (SELECT COUNT(*) FROM surat_masuk)  AS masuk,
      (SELECT COUNT(*) FROM surat_keluar) AS keluar,
      (SELECT COUNT(*) FROM users WHERE status = 'aktif') AS pengguna,
      (SELECT COUNT(*) FROM surat_masuk
         WHERE tanggal_surat >= ${awal} AND tanggal_surat < (${awal} + INTERVAL '1 month')::date)
      + (SELECT COUNT(*) FROM surat_keluar
         WHERE tanggal_surat >= ${awal} AND tanggal_surat < (${awal} + INTERVAL '1 month')::date) AS bulan_ini,
      (SELECT COUNT(*) FROM surat_masuk sm
         WHERE NOT EXISTS (SELECT 1 FROM disposisi d WHERE d.surat_masuk_id = sm.id)) AS belum_disposisi,
      ${awal} AS awal_bulan,
      (${awal} + INTERVAL '1 month' - INTERVAL '1 day')::date AS akhir_bulan
  `);
  const masukBaru = await query(
    `SELECT id, nomor_surat, pengirim, perihal, tanggal_diterima
       FROM surat_masuk ORDER BY tanggal_diterima DESC, id DESC LIMIT 5`
  );
  const keluarBaru = await query(
    `SELECT id, nomor_surat, tujuan, perihal, tanggal_surat
       FROM surat_keluar ORDER BY tanggal_surat DESC, id DESC LIMIT 5`
  );

  return (
    <div>
      <Judul judul="Dashboard" sub={`Selamat datang, ${user.nama}.`} />

      <StatStrip kolom={4}>
        <StatCard label="Total surat masuk" value={r.masuk} warna="aqua" href="/surat-masuk" />
        <StatCard label="Total surat keluar" value={r.keluar} warna="coral" href="/surat-keluar" />
        <StatCard label="Pengguna aktif" value={r.pengguna} warna="violet" href="/petugas?status=aktif" />
        <StatCard label="Surat bulan ini" value={r.bulan_ini} warna="sun" href={`/arsip?dari=${r.awal_bulan}&sampai=${r.akhir_bulan}`} hint="Masuk + keluar, menurut tanggal surat" />
      </StatStrip>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {Number(r.belum_disposisi) > 0 ? (
          <Link href="/surat-masuk?status=belum_disposisi" className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 hover:bg-amber-100">
            {Number(r.belum_disposisi).toLocaleString('id-ID')} surat masuk belum didisposisikan. Periksa daftar surat masuk.
          </Link>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Link href="/surat-masuk/baru" className="btn-primary">Tambah surat masuk</Link>
          <Link href="/surat-keluar/baru" className="btn-secondary">Tambah surat keluar</Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card border-t-4 border-t-aqua-400">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Surat masuk terbaru</h2>
            <Link href="/surat-masuk" className="text-sm font-medium text-indigo-700 hover:underline">Lihat semua</Link>
          </div>
          {masukBaru.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada surat masuk. Catat surat pertama lewat tombol Tambah surat masuk.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {masukBaru.map((s) => (
                <li key={s.id}>
                  <Link href={`/surat-masuk/${s.id}`} className="block py-2.5 hover:bg-slate-50">
                    <div className="font-medium">{s.perihal}</div>
                    <div className="text-xs text-slate-500">{s.nomor_surat} · dari {s.pengirim} · {tglIndo(s.tanggal_diterima)}</div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card border-t-4 border-t-coral-400">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Surat keluar terbaru</h2>
            <Link href="/surat-keluar" className="text-sm font-medium text-indigo-700 hover:underline">Lihat semua</Link>
          </div>
          {keluarBaru.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada surat keluar. Catat surat pertama lewat tombol Tambah surat keluar.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-sm">
              {keluarBaru.map((s) => (
                <li key={s.id}>
                  <Link href={`/surat-keluar/${s.id}`} className="block py-2.5 hover:bg-slate-50">
                    <div className="font-medium">{s.perihal}</div>
                    <div className="text-xs text-slate-500">{s.nomor_surat} · untuk {s.tujuan} · {tglIndo(s.tanggal_surat)}</div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

async function DashboardKepalaDivisi({ user }) {
  const [r] = await query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(CASE WHEN status_baca = 'belum_dibaca' THEN 1 ELSE 0 END), 0) AS belum,
            COALESCE(SUM(CASE WHEN status_baca = 'sudah_dibaca' THEN 1 ELSE 0 END), 0) AS sudah
       FROM disposisi WHERE kepala_divisi_id = ?`,
    [user.id]
  );
  const [kel] = await query(
    'SELECT COUNT(*) AS n FROM surat_keluar_divisi WHERE divisi = ?',
    [user.divisi]
  );
  const terbaru = await query(
    `SELECT sm.id, sm.nomor_surat, sm.pengirim, sm.perihal, d.status_baca, d.tanggal_disposisi
       FROM disposisi d JOIN surat_masuk sm ON sm.id = d.surat_masuk_id
      WHERE d.kepala_divisi_id = ?
      ORDER BY d.tanggal_disposisi DESC, d.id DESC
      LIMIT 5`,
    [user.id]
  );

  return (
    <div>
      <Judul judul="Dashboard" sub={`Kepala Divisi ${user.divisi}`} />

      <StatStrip kolom={4}>
        <StatCard label="Surat masuk divisi" value={r.total} href="/surat-masuk" />
        <StatCard label="Belum dibaca" value={Number(r.belum)} warna="sun" href="/surat-masuk?status=belum_dibaca" />
        <StatCard label="Sudah dibaca" value={Number(r.sudah)} warna="aqua" href="/surat-masuk?status=sudah_dibaca" />
        <StatCard label="Surat keluar divisi" value={kel.n} warna="coral" href="/surat-keluar" />
      </StatStrip>

      <section className="card mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Surat masuk terbaru</h2>
          <div className="flex gap-4 text-sm font-medium text-indigo-700">
            <Link href="/surat-masuk" className="hover:underline">Semua surat masuk</Link>
            <Link href="/surat-keluar" className="hover:underline">Surat keluar divisi</Link>
          </div>
        </div>
        {terbaru.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada surat yang ditujukan kepada divisi Anda.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {terbaru.map((t) => (
              <li key={t.id}>
                <Link href={`/surat-masuk/${t.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:bg-slate-50">
                  <span className="min-w-0">
                    <span className="block font-medium">{t.perihal}</span>
                    <span className="block text-xs text-slate-500">
                      {t.nomor_surat} · dari {t.pengirim} · {waktuIndo(t.tanggal_disposisi)}
                    </span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    t.status_baca === 'belum_dibaca' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {t.status_baca === 'belum_dibaca' ? 'Belum dibaca' : 'Sudah dibaca'}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

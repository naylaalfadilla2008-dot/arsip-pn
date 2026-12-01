import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { tglIndo } from "@/lib/format";
import Pagination from "@/components/Pagination";
import HapusSuratButton from "@/components/HapusSuratButton";

export const metadata = { title: "Surat Masuk — Arsip Surat" };

const PER_HALAMAN = 10;
const TGL = /^\d{4}-\d{2}-\d{2}$/;

const STATUS_PETUGAS = [
  ["belum_disposisi", "Belum didisposisi"],
  ["belum_dibaca", "Belum dibaca"],
  ["sudah_dibaca", "Sudah dibaca"],
];
const STATUS_KADIV = [
  ["belum_dibaca", "Belum dibaca"],
  ["sudah_dibaca", "Sudah dibaca"],
];

function statusDisposisi(r, kadiv) {
  const abu = "bg-slate-100 text-slate-600";
  const kuning = "bg-amber-100 text-amber-700";
  const hijau = "bg-green-100 text-green-700";
  if (kadiv) {
    return r.status_saya === "belum_dibaca"
      ? { teks: "Belum dibaca", kelas: kuning }
      : { teks: "Sudah dibaca", kelas: hijau };
  }
  const n = Number(r.n_disposisi);
  const belum = Number(r.n_belum);
  if (n === 0) return { teks: "Belum didisposisi", kelas: abu };
  if (belum === n) return { teks: "Belum dibaca", kelas: kuning };
  if (belum === 0) return { teks: "Sudah dibaca", kelas: hijau };
  return { teks: "Sebagian dibaca", kelas: kuning };
}

export default async function SuratMasukPage({ searchParams }) {
  const user = await requireUser();
  const kadiv = user.peran === "kepala_divisi";
  const uid = Number(user.id);

  const q = (searchParams.q ?? "").toString().trim();
  const dari = TGL.test(searchParams.dari ?? "") ? searchParams.dari : "";
  const sampai = TGL.test(searchParams.sampai ?? "") ? searchParams.sampai : "";
  const daftarStatus = kadiv ? STATUS_KADIV : STATUS_PETUGAS;
  const status = daftarStatus.some(([k]) => k === searchParams.status)
    ? searchParams.status
    : "";
  const halaman = Math.max(1, parseInt(searchParams.page, 10) || 1);

  const where = [];
  const params = [];
  if (kadiv) {
    where.push(
      `EXISTS (SELECT 1 FROM disposisi dx WHERE dx.surat_masuk_id = sm.id AND dx.kepala_divisi_id = ${uid})`,
    );
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(
      "(sm.nomor_surat LIKE ? OR sm.pengirim LIKE ? OR sm.perihal LIKE ?)",
    );
    params.push(like, like, like);
  }
  if (dari) {
    where.push("sm.tanggal_diterima >= ?");
    params.push(dari);
  }
  if (sampai) {
    where.push("sm.tanggal_diterima <= ?");
    params.push(sampai);
  }
  if (status) {
    const ada = "SELECT 1 FROM disposisi dy WHERE dy.surat_masuk_id = sm.id";
    if (kadiv) {
      where.push(
        `EXISTS (${ada} AND dy.kepala_divisi_id = ${uid} AND dy.status_baca = '${status}')`,
      );
    } else if (status === "belum_disposisi") {
      where.push(`NOT EXISTS (${ada})`);
    } else if (status === "belum_dibaca") {
      where.push(`EXISTS (${ada} AND dy.status_baca = 'belum_dibaca')`);
    } else {
      where.push(
        `EXISTS (${ada}) AND NOT EXISTS (${ada} AND dy.status_baca = 'belum_dibaca')`,
      );
    }
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [{ total }] = await query(
    `SELECT COUNT(*) AS total FROM surat_masuk sm ${w}`,
    params,
  );
  const jumlahHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const aktif = Math.min(halaman, jumlahHalaman);

  const rows = await query(
    `SELECT sm.id, sm.nomor_surat, sm.tanggal_diterima, sm.pengirim, sm.perihal, sm.berkas_lampiran,
            (SELECT COUNT(*) FROM disposisi d WHERE d.surat_masuk_id = sm.id) AS n_disposisi,
            (SELECT COUNT(*) FROM disposisi d WHERE d.surat_masuk_id = sm.id AND d.status_baca = 'belum_dibaca') AS n_belum,
            (SELECT STRING_AGG(k.divisi, ', ' ORDER BY k.divisi)
               FROM disposisi d JOIN users k ON k.id = d.kepala_divisi_id
              WHERE d.surat_masuk_id = sm.id) AS tujuan,
            (SELECT status_baca FROM disposisi d WHERE d.surat_masuk_id = sm.id AND d.kepala_divisi_id = ${uid}) AS status_saya
       FROM surat_masuk sm
       ${w}
      ORDER BY sm.tanggal_diterima DESC, sm.id DESC
      LIMIT ? OFFSET ?`,
    [...params, PER_HALAMAN, (aktif - 1) * PER_HALAMAN],
  );

  const href = (p) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (dari) sp.set("dari", dari);
    if (sampai) sp.set("sampai", sampai);
    if (status) sp.set("status", status);
    sp.set("page", String(p));
    return `/surat-masuk?${sp.toString()}`;
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Surat Masuk</h1>
          <p className="text-sm text-slate-500">
            {kadiv
              ? `Surat yang ditujukan kepada divisi ${user.divisi}.`
              : "Surat yang diterima perusahaan."}
          </p>
        </div>
        {!kadiv && (
          <Link href="/surat-masuk/baru" className="btn-primary">
            + Tambah Surat
          </Link>
        )}
      </div>

      <form method="get" className="card mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Cari nomor surat / pengirim / perihal
          </label>
          <input
            name="q"
            defaultValue={q}
            className="input"
            placeholder="Ketik lalu Enter"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Diterima dari
          </label>
          <input
            type="date"
            name="dari"
            defaultValue={dari}
            className="input"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Sampai
          </label>
          <input
            type="date"
            name="sampai"
            defaultValue={sampai}
            className="input"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Status disposisi
          </label>
          <select name="status" defaultValue={status} className="input">
            <option value="">Semua</option>
            {daftarStatus.map(([k, nama]) => (
              <option key={k} value={k}>
                {nama}
              </option>
            ))}
          </select>
        </div>
        <button className="btn-secondary">Terapkan</button>
        <Link href="/surat-masuk" className="btn-secondary">
          Reset
        </Link>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Nomor Surat</th>
              <th className="px-4 py-3">Tgl Diterima</th>
              <th className="px-4 py-3">Pengirim</th>
              <th className="px-4 py-3">Perihal</th>
              <th className="px-4 py-3">Status Disposisi</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  {q || dari || sampai || status
                    ? "Tidak ada surat yang cocok dengan pencarian."
                    : "Belum ada surat masuk."}
                </td>
              </tr>
            )}
            {rows.map((r) => {
              const st = statusDisposisi(r, kadiv);
              return (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">
                    {r.nomor_surat}
                    {r.berkas_lampiran && (
                      <span title="Ada lampiran" className="ml-1.5">
                        📎
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    {tglIndo(r.tanggal_diterima)}
                  </td>
                  <td className="px-4 py-3">{r.pengirim}</td>
                  <td className="px-4 py-3">{r.perihal}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${st.kelas}`}
                    >
                      {st.teks}
                    </span>
                    {!kadiv && r.tujuan && (
                      <div className="mt-0.5 text-xs text-slate-400">
                        {r.tujuan}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                    <Link
                      href={`/surat-masuk/${r.id}`}
                      className="font-medium text-indigo-700 hover:underline"
                    >
                      Lihat
                    </Link>
                    {!kadiv && (
                      <>
                        <Link
                          href={`/surat-masuk/${r.id}/ubah`}
                          className="ml-3 font-medium text-indigo-700 hover:underline"
                        >
                          Ubah
                        </Link>
                        <HapusSuratButton url={`/api/surat-masuk/${r.id}`} nama={r.nomor_surat} />
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        page={aktif}
        pages={jumlahHalaman}
        total={total}
        href={href}
        satuan="surat"
      />
    </div>
  );
}

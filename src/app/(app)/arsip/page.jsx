import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { tglIndo } from "@/lib/format";
import Pagination from "@/components/Pagination";

export const metadata = { title: "Arsip Surat — Arsip Surat" };

const PER_HALAMAN = 10;
const TGL = /^\d{4}-\d{2}-\d{2}$/;

export default async function ArsipPage({ searchParams }) {
  await requireUser(["petugas"]); // arsip gabungan hanya untuk petugas

  const q = (searchParams.q ?? "").toString().trim();
  const jenis = ["masuk", "keluar"].includes(searchParams.jenis)
    ? searchParams.jenis
    : "";
  const dari = TGL.test(searchParams.dari ?? "") ? searchParams.dari : "";
  const sampai = TGL.test(searchParams.sampai ?? "") ? searchParams.sampai : "";
  const halaman = Math.max(1, parseInt(searchParams.page, 10) || 1);

  const where = [];
  const params = [];
  if (jenis) {
    where.push("a.jenis = ?");
    params.push(jenis);
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(a.nomor_surat LIKE ? OR a.perihal LIKE ? OR a.pihak LIKE ?)");
    params.push(like, like, like);
  }
  if (dari) {
    where.push("a.tanggal_surat >= ?");
    params.push(dari);
  }
  if (sampai) {
    where.push("a.tanggal_surat <= ?");
    params.push(sampai);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [{ total }] = await query(
    `SELECT COUNT(*) AS total FROM v_arsip_surat a ${w}`,
    params,
  );
  const jumlahHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const aktif = Math.min(halaman, jumlahHalaman);

  const rows = await query(
    `SELECT a.jenis, a.id, a.nomor_surat, a.tanggal_surat, a.pihak, a.perihal, a.berkas_lampiran
       FROM v_arsip_surat a
       ${w}
      ORDER BY a.tanggal_surat DESC, a.created_at DESC, a.id DESC
      LIMIT ? OFFSET ?`,
    [...params, PER_HALAMAN, (aktif - 1) * PER_HALAMAN],
  );

  const href = (p) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (jenis) sp.set("jenis", jenis);
    if (dari) sp.set("dari", dari);
    if (sampai) sp.set("sampai", sampai);
    sp.set("page", String(p));
    return `/arsip?${sp.toString()}`;
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Arsip Surat</h1>
        <p className="text-sm text-slate-500">
          Gabungan surat masuk dan surat keluar. Halaman ini hanya untuk
          melihat; perubahan dilakukan lewat menu Surat Masuk atau Surat Keluar.
        </p>
      </div>

      <form method="get" className="card mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Cari nomor surat / pengirim atau tujuan / perihal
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
            Jenis surat
          </label>
          <select name="jenis" defaultValue={jenis} className="input">
            <option value="">Semua</option>
            <option value="masuk">Surat Masuk</option>
            <option value="keluar">Surat Keluar</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Tanggal surat dari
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
        <button className="btn-secondary">Terapkan</button>
        <Link href="/arsip" className="btn-secondary">
          Reset
        </Link>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Jenis</th>
              <th className="px-4 py-3">Nomor Surat</th>
              <th className="px-4 py-3">Tgl Surat</th>
              <th className="px-4 py-3">Pengirim / Tujuan</th>
              <th className="px-4 py-3">Perihal</th>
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
                  {q || jenis || dari || sampai
                    ? "Tidak ada surat yang cocok dengan pencarian."
                    : "Arsip masih kosong."}
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={`${r.jenis}-${r.id}`}>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      r.jenis === "masuk"
                        ? "bg-aqua-100 text-aqua-700"
                        : "bg-coral-100 text-coral-700"
                    }`}
                  >
                    {r.jenis === "masuk" ? "Masuk" : "Keluar"}
                  </span>
                </td>
                {/* <td className="px-4 py-3 font-medium">
                  {r.nomor_surat}
                  {r.berkas_lampiran && (
                    <span title="Ada lampiran" className="ml-1.5">
                      📎
                    </span>
                  )}
                </td> */}
                <td className="whitespace-nowrap px-4 py-3">
                  {tglIndo(r.tanggal_surat)}
                </td>
                <td className="px-4 py-3">{r.pihak}</td>
                <td className="px-4 py-3">{r.perihal}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <Link
                    href={
                      r.jenis === "masuk"
                        ? `/surat-masuk/${r.id}`
                        : `/surat-keluar/${r.id}`
                    }
                    className="font-medium text-indigo-700 hover:underline"
                  >
                    Lihat
                  </Link>
                </td>
              </tr>
            ))}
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

import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { DIVISI } from "@/lib/constants";
import { tglIndo } from "@/lib/format";
import Pagination from "@/components/Pagination";
import HapusSuratButton from "@/components/HapusSuratButton";

export const metadata = { title: "Surat Keluar — Arsip Surat" };

const PER_HALAMAN = 10;
const TGL = /^\d{4}-\d{2}-\d{2}$/;

export default async function SuratKeluarPage({ searchParams }) {
  const user = await requireUser();
  const kadiv = user.peran === "kepala_divisi";

  const q = (searchParams.q ?? "").toString().trim();
  const dari = TGL.test(searchParams.dari ?? "") ? searchParams.dari : "";
  const sampai = TGL.test(searchParams.sampai ?? "") ? searchParams.sampai : "";
  const divisi =
    !kadiv &&
    (DIVISI.includes(searchParams.divisi) || searchParams.divisi === "_kosong")
      ? searchParams.divisi
      : "";
  const halaman = Math.max(1, parseInt(searchParams.page, 10) || 1);

  const where = [];
  const params = [];
  if (kadiv) {
    // hak akses kepala divisi: hanya surat keluar yang ditandai untuk divisinya
    where.push(
      "EXISTS (SELECT 1 FROM surat_keluar_divisi dx WHERE dx.surat_keluar_id = sk.id AND dx.divisi = ?)",
    );
    params.push(user.divisi);
  }
  if (divisi === "_kosong") {
    where.push(
      "NOT EXISTS (SELECT 1 FROM surat_keluar_divisi dx WHERE dx.surat_keluar_id = sk.id)",
    );
  } else if (divisi) {
    where.push(
      "EXISTS (SELECT 1 FROM surat_keluar_divisi dx WHERE dx.surat_keluar_id = sk.id AND dx.divisi = ?)",
    );
    params.push(divisi);
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push(
      "(sk.nomor_surat LIKE ? OR sk.tujuan LIKE ? OR sk.perihal LIKE ?)",
    );
    params.push(like, like, like);
  }
  if (dari) {
    where.push("sk.tanggal_surat >= ?");
    params.push(dari);
  }
  if (sampai) {
    where.push("sk.tanggal_surat <= ?");
    params.push(sampai);
  }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [{ total }] = await query(
    `SELECT COUNT(*) AS total FROM surat_keluar sk ${w}`,
    params,
  );
  const jumlahHalaman = Math.max(1, Math.ceil(total / PER_HALAMAN));
  const aktif = Math.min(halaman, jumlahHalaman);

  const rows = await query(
    `SELECT sk.id, sk.nomor_surat, sk.tanggal_surat, sk.tujuan, sk.perihal, sk.berkas_lampiran,
            (SELECT STRING_AGG(d.divisi, ', ' ORDER BY d.divisi)
               FROM surat_keluar_divisi d WHERE d.surat_keluar_id = sk.id) AS divisi
       FROM surat_keluar sk
       ${w}
      ORDER BY sk.tanggal_surat DESC, sk.id DESC
      LIMIT ? OFFSET ?`,
    [...params, PER_HALAMAN, (aktif - 1) * PER_HALAMAN],
  );

  const href = (p) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (divisi) sp.set("divisi", divisi);
    if (dari) sp.set("dari", dari);
    if (sampai) sp.set("sampai", sampai);
    sp.set("page", String(p));
    return `/surat-keluar?${sp.toString()}`;
  };

  const kolom = kadiv ? 5 : 6;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Surat Keluar</h1>
          <p className="text-sm text-slate-500">
            {kadiv
              ? `Surat keluar yang berkaitan dengan divisi ${user.divisi}.`
              : "Surat yang dikirim perusahaan."}
          </p>
        </div>
        {!kadiv && (
          <Link href="/surat-keluar/baru" className="btn-primary">
            + Tambah Surat
          </Link>
        )}
      </div>

      <form method="get" className="card mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Cari nomor surat / tujuan / perihal
          </label>
          <input
            name="q"
            defaultValue={q}
            className="input"
            placeholder="Ketik lalu Enter"
          />
        </div>
        {!kadiv && (
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Divisi
            </label>
            <select name="divisi" defaultValue={divisi} className="input">
              <option value="">Semua</option>
              {DIVISI.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
              <option value="_kosong">Tanpa divisi</option>
            </select>
          </div>
        )}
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
        <Link href="/surat-keluar" className="btn-secondary">
          Reset
        </Link>
      </form>

      <div className="card overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Nomor Surat</th>
              <th className="px-4 py-3">Tgl Surat</th>
              <th className="px-4 py-3">Tujuan</th>
              <th className="px-4 py-3">Perihal</th>
              {!kadiv && <th className="px-4 py-3">Divisi</th>}
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={kolom}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  {q || dari || sampai || divisi
                    ? "Tidak ada surat yang cocok dengan pencarian."
                    : "Belum ada surat keluar."}
                </td>
              </tr>
            )}
            {rows.map((r) => (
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
                  {tglIndo(r.tanggal_surat)}
                </td>
                <td className="px-4 py-3">{r.tujuan}</td>
                <td className="px-4 py-3">{r.perihal}</td>
                {!kadiv && (
                  <td className="px-4 py-3">
                    {r.divisi ? (
                      <div className="flex flex-wrap gap-1">
                        {r.divisi.split(", ").map((d) => (
                          <span
                            key={d}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                  <Link
                    href={`/surat-keluar/${r.id}`}
                    className="font-medium text-indigo-700 hover:underline"
                  >
                    Lihat
                  </Link>
                  {!kadiv && (
                    <>
                      <Link
                        href={`/surat-keluar/${r.id}/ubah`}
                        className="ml-3 font-medium text-indigo-700 hover:underline"
                      >
                        Ubah
                      </Link>
                      <HapusSuratButton url={`/api/surat-keluar/${r.id}`} nama={r.nomor_surat} />
                    </>
                  )}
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

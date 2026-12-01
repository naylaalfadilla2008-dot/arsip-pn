"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Alert from "@/components/Alert";
import { DIVISI } from "@/lib/constants";

const MAKS = 5 * 1024 * 1024;

/** mode: 'baru' | 'ubah'. Surat keluar tidak memiliki tanggal diterima. */
export default function SuratKeluarForm({
  mode,
  id,
  awal,
  adaLampiran = false,
}) {
  const router = useRouter();
  const [f, setF] = useState({
    nomor_surat: awal?.nomor_surat ?? "",
    tanggal_surat: awal?.tanggal_surat ?? "",
    tujuan: awal?.tujuan ?? "",
    perihal: awal?.perihal ?? "",
    keterangan: awal?.keterangan ?? "",
  });
  const [file, setFile] = useState(null);
  const [hapus, setHapus] = useState(false);
  const [divisi, setDivisi] = useState(awal?.divisi ?? []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function ubahDivisi(d) {
    setDivisi((x) => (x.includes(d) ? x.filter((i) => i !== d) : [...x, d]));
  }

  function pilihFile(e) {
    const berkas = e.target.files?.[0] ?? null;
    if (berkas && berkas.size > MAKS) {
      setError("Ukuran lampiran maksimal 5 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(berkas);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append("lampiran", file);
    if (hapus && !file) fd.append("hapus_lampiran", "1");
    divisi.forEach((d) => fd.append("divisi", d));

    try {
      const res = await fetch(
        mode === "baru" ? "/api/surat-keluar" : `/api/surat-keluar/${id}`,
        {
          method: mode === "baru" ? "POST" : "PATCH",
          body: fd,
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan.");
        return;
      }
      router.push(`/surat-keluar/${data.id}`);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setBusy(false);
    }
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={onSubmit} className="card max-w-2xl space-y-4">
      <Alert>{error}</Alert>

      <div>
        <label htmlFor="nomor" className="mb-1 block text-sm font-medium">
          Nomor surat
        </label>
        <input
          id="nomor"
          required
          maxLength={100}
          className="input"
          value={f.nomor_surat}
          onChange={set("nomor_surat")}
        />
      </div>

      <div className="sm:w-1/2">
        <label htmlFor="tgls" className="mb-1 block text-sm font-medium">
          Tanggal surat
        </label>
        <input
          id="tgls"
          type="date"
          required
          className="input"
          value={f.tanggal_surat}
          onChange={set("tanggal_surat")}
        />
      </div>

      <div>
        <label htmlFor="tujuan" className="mb-1 block text-sm font-medium">
          Tujuan
        </label>
        <input
          id="tujuan"
          required
          maxLength={150}
          className="input"
          value={f.tujuan}
          onChange={set("tujuan")}
        />
      </div>

      <div>
        <label htmlFor="perihal" className="mb-1 block text-sm font-medium">
          Perihal
        </label>
        <input
          id="perihal"
          required
          maxLength={255}
          className="input"
          value={f.perihal}
          onChange={set("perihal")}
        />
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">
          Divisi terkait{" "}
          <span className="font-normal text-slate-400">
            (opsional, boleh lebih dari satu)
          </span>
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {DIVISI.map((d) => (
            <label
              key={d}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm hover:bg-slate-50"
            >
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={divisi.includes(d)}
                onChange={() => ubahDivisi(d)}
              />
              {d}
            </label>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Kepala divisi yang dipilih dapat melihat surat ini di menu Surat
          Keluar mereka. Boleh dikosongkan.
        </p>
      </fieldset>

      <div>
        <label htmlFor="ket" className="mb-1 block text-sm font-medium">
          Keterangan{" "}
          <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <textarea
          id="ket"
          rows={3}
          maxLength={5000}
          className="input"
          value={f.keterangan}
          onChange={set("keterangan")}
        />
      </div>

      <div>
        <label htmlFor="lampiran" className="mb-1 block text-sm font-medium">
          Lampiran{" "}
          <span className="font-normal text-slate-400">
            (PDF/JPG/PNG, maks. 5 MB, opsional)
          </span>
        </label>
        {mode === "ubah" && adaLampiran && (
          <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
            <a
              href={`/api/lampiran/keluar/${id}`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-indigo-700 hover:underline"
            >
              📎 Lihat lampiran saat ini
            </a>
            <label className="flex items-center gap-1.5 text-slate-600">
              <input
                type="checkbox"
                checked={hapus}
                onChange={(e) => setHapus(e.target.checked)}
              />
              Hapus lampiran ini
            </label>
          </div>
        )}
        <input
          id="lampiran"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          onChange={pilihFile}
          className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-slate-200"
        />
        {mode === "ubah" && adaLampiran && (
          <p className="mt-1 text-xs text-slate-500">
            Memilih file baru akan menggantikan lampiran saat ini.
          </p>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? "Menyimpan…" : "Simpan"}
        </button>
        <Link
          href={mode === "ubah" ? `/surat-keluar/${id}` : "/surat-keluar"}
          className="btn-secondary"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}

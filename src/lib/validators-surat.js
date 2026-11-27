import { z } from 'zod';
import { DIVISI } from './constants';

const tanggal = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid.')
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  }, 'Tanggal tidak valid.');

const teksWajib = (label, max) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(max, `${label} maksimal ${max} karakter.`);

const keterangan = z
  .string()
  .trim()
  .max(5000, 'Keterangan maksimal 5000 karakter.')
  .optional()
  .transform((v) => (v ? v : null));

export const suratMasukSchema = z
  .object({
    nomor_surat: teksWajib('Nomor surat', 100),
    tanggal_surat: tanggal,
    tanggal_diterima: tanggal,
    pengirim: teksWajib('Pengirim', 150),
    perihal: teksWajib('Perihal', 255),
    keterangan,
  })
  .refine((v) => v.tanggal_diterima >= v.tanggal_surat, {
    path: ['tanggal_diterima'],
    message: 'Tanggal diterima tidak boleh sebelum tanggal surat.',
  });

export const suratKeluarSchema = z.object({
  nomor_surat: teksWajib('Nomor surat', 100),
  tanggal_surat: tanggal,
  tujuan: teksWajib('Tujuan', 150),
  perihal: teksWajib('Perihal', 255),
  keterangan,
});

/** Ambil hanya field teks dari FormData (file diabaikan di sini). */
export function teksDariFormData(fd) {
  const out = {};
  for (const [k, v] of fd.entries()) if (typeof v === 'string') out[k] = v;
  return out;
}

/** Divisi terkait surat keluar: boleh kosong, boleh lebih dari satu. Hasil: { divisi: [...] } atau { error }. */
export function ambilDivisiDariFormData(fd) {
  const unik = [...new Set(fd.getAll('divisi').filter((v) => typeof v === 'string'))];
  if (unik.some((d) => !DIVISI.includes(d))) return { error: 'Divisi tidak valid.' };
  return { divisi: unik };
}

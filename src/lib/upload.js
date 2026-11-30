// Penyimpanan lampiran di folder upload (server). Dipakai Surat Masuk (tahap 3) & Surat Keluar (tahap 4).
import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

export const MAKS_BYTE = 5 * 1024 * 1024; // 5 MB
export const NAMA_AMAN = /^[a-f0-9-]{36}\.(pdf|jpg|png)$/;
export const MIME = { pdf: 'application/pdf', jpg: 'image/jpeg', png: 'image/png' };

function root() {
  return path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads');
}

function gunakanSupabaseStorage() {
  return process.env.VERCEL === '1' || process.env.UPLOAD_STORAGE === 'supabase';
}

function bucketLampiran() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error('SUPABASE_URL dan SUPABASE_SECRET_KEY wajib diatur untuk penyimpanan lampiran di Vercel.');
  }
  const client = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return client.storage.from(process.env.SUPABASE_STORAGE_BUCKET || 'arsip-surat-lampiran');
}

function pathLampiran(folder, nama) {
  return `${folder}/${nama}`;
}

/** Jenis file ditentukan dari isi file (magic bytes), bukan dari nama/ekstensi yang bisa dipalsukan. */
export function deteksiTipe(buf) {
  if (buf.length >= 4 && buf.subarray(0, 4).toString('latin1') === '%PDF') return 'pdf';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  return null;
}

/**
 * Simpan lampiran dari FormData.
 * Hasil: { berkas: null } (tidak ada file) | { berkas: 'uuid.pdf' } | { error: '...' }
 */
export async function simpanLampiran(file, folder) {
  if (!file || typeof file === 'string' || file.size === 0) return { berkas: null };
  if (file.size > MAKS_BYTE) return { error: 'Ukuran lampiran maksimal 5 MB.' };

  const buf = Buffer.from(await file.arrayBuffer());
  const tipe = deteksiTipe(buf);
  if (!tipe) return { error: 'Lampiran harus berupa file PDF, JPG, atau PNG.' };

  const nama = `${randomUUID()}.${tipe}`;
  if (gunakanSupabaseStorage()) {
    const { error } = await bucketLampiran().upload(pathLampiran(folder, nama), buf, {
      contentType: MIME[tipe],
      upsert: false,
    });
    if (error) throw new Error(`Gagal menyimpan lampiran ke Supabase Storage: ${error.message}`);
    return { berkas: nama };
  }

  const dir = path.join(root(), folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, nama), buf);
  return { berkas: nama };
}

export async function hapusLampiran(folder, nama) {
  if (!nama || !NAMA_AMAN.test(nama)) return;
  if (gunakanSupabaseStorage()) {
    const { error } = await bucketLampiran().remove([pathLampiran(folder, nama)]);
    if (error) throw new Error(`Gagal menghapus lampiran dari Supabase Storage: ${error.message}`);
    return;
  }
  await fs.unlink(path.join(root(), folder, nama)).catch(() => {});
}

export async function bacaLampiran(folder, nama) {
  if (!nama || !NAMA_AMAN.test(nama)) return null;
  if (gunakanSupabaseStorage()) {
    const { data, error } = await bucketLampiran().download(pathLampiran(folder, nama));
    if (error) {
      if (error.statusCode === '404' || error.statusCode === 404) return null;
      throw new Error(`Gagal membaca lampiran dari Supabase Storage: ${error.message}`);
    }
    return Buffer.from(await data.arrayBuffer());
  }
  try {
    return await fs.readFile(path.join(root(), folder, nama));
  } catch {
    return null;
  }
}

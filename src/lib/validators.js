import { z } from 'zod';
import { DIVISI, PERAN } from './constants';

export const passwordBaru = z
  .string()
  .min(8, 'Password minimal 8 karakter.')
  .max(100, 'Password terlalu panjang.')
  .regex(/[A-Za-z]/, 'Password harus mengandung huruf.')
  .regex(/[0-9]/, 'Password harus mengandung angka.');

const nama = z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100, 'Nama maksimal 100 karakter.');
const email = z.string().trim().toLowerCase().email('Format email tidak valid.').max(150);

function cekDivisi(v, ctx) {
  if (v.peran === 'kepala_divisi' && !v.divisi) {
    ctx.addIssue({ code: 'custom', path: ['divisi'], message: 'Divisi wajib dipilih untuk Kepala Divisi.' });
  }
}

const akunDasar = {
  nama,
  email,
  peran: z.enum(PERAN, { errorMap: () => ({ message: 'Peran tidak valid.' }) }),
  divisi: z.enum(DIVISI).nullable().optional(),
};

export const petugasCreateSchema = z.object({ ...akunDasar, password: passwordBaru }).superRefine(cekDivisi);
export const petugasUpdateSchema = z.object(akunDasar).superRefine(cekDivisi);
export const statusSchema = z.object({ status: z.enum(['aktif', 'nonaktif']) });
export const profilSchema = z.object({ nama, email });

export const gantiPasswordSchema = z
  .object({
    password_lama: z.string().min(1, 'Password lama wajib diisi.'),
    password_baru: passwordBaru,
    konfirmasi: z.string(),
  })
  .refine((v) => v.password_baru === v.konfirmasi, {
    path: ['konfirmasi'],
    message: 'Konfirmasi password tidak sama.',
  })
  .refine((v) => v.password_baru !== v.password_lama, {
    path: ['password_baru'],
    message: 'Password baru tidak boleh sama dengan password lama.',
  });

export function firstError(zodError) {
  return zodError.issues[0]?.message || 'Data tidak valid.';
}

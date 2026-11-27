import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';

// Menangkap semua alamat yang tidak dikenal; tampil sebagai "Halaman tidak ditemukan" lengkap dengan sidebar.
export default async function AlamatTidakDikenal() {
  await requireUser();
  notFound();
}

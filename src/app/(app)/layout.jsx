import { redirect } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import BingkaiHalaman from '@/components/BingkaiHalaman';
import NotifikasiKadiv from '@/components/NotifikasiKadiv';
import { getCurrentUser, labelPeran } from '@/lib/auth';
import { menuFor } from '@/lib/menu';

// Layout hanya memastikan sudah login. Kewajiban ganti password dicek di tiap halaman
// (requireUser) supaya halaman /profil tetap bisa dibuka tanpa berputar-putar.
export default async function AppLayout({ children }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return (
    <div className="min-h-screen md:flex">
      <Sidebar user={{ nama: user.nama, label: labelPeran(user) }} menu={menuFor(user.peran)} />
      <BingkaiHalaman>
        {user.peran === 'kepala_divisi' && !user.wajib_ganti_password && <NotifikasiKadiv />}
        {children}
      </BingkaiHalaman>
    </div>
  );
}

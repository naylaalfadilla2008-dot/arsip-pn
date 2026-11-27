import { requireUser, labelPeran } from '@/lib/auth';
import Alert from '@/components/Alert';
import ProfilForms from './ProfilForms';

export const metadata = { title: 'Profil Saya — Arsip Surat' };

export default async function ProfilPage() {
  const user = await requireUser(undefined, { skipForceChange: true });
  const wajib = Boolean(user.wajib_ganti_password);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Profil Saya</h1>
        <p className="text-sm text-slate-500">{labelPeran(user)}</p>
      </div>
      {wajib && (
        <Alert type="warning">
          Anda wajib mengganti password sebelum dapat memakai menu lain.
        </Alert>
      )}
      <ProfilForms user={{ nama: user.nama, email: user.email }} wajib={wajib} />
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Gagal masuk.');
        return;
      }
      router.replace('/dashboard');
      router.refresh();
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <div role="alert" className="rounded-md border border-coral-200 bg-coral-50 px-3 py-2.5 text-sm text-coral-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
        <input
          id="email" type="email" autoComplete="username" required className="input py-2.5"
          placeholder="nama@nsprime.co.id"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
        <div className="relative">
          <input
            id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required
            className="input py-2.5 pr-24"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="button" aria-pressed={show} onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-indigo-700 hover:text-indigo-900"
          >
            {show ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox" className="h-4 w-4 accent-indigo-600" checked={form.remember}
          onChange={(e) => setForm({ ...form, remember: e.target.checked })}
        />
        Ingat saya di perangkat ini
      </label>

      <button type="submit" className="btn-primary w-full py-2.5 text-base" disabled={loading}>
        {loading ? 'Memeriksa…' : 'Masuk'}
      </button>

      <p className="rounded-md bg-sun-50 px-3 py-2.5 text-center text-xs text-sun-700">
        Lupa password? Hubungi petugas pengelola akun untuk mereset password Anda.
      </p>
    </form>
  );
}

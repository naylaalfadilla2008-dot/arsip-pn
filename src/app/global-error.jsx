'use client';

// Dipakai hanya bila kerangka utama aplikasi gagal dimuat; tidak memakai Tailwind karena CSS tidak terjamin termuat.
export default function GlobalError({ reset }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: 'Segoe UI, system-ui, sans-serif', background: '#F5F7FD', margin: 0 }}>
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <div style={{ maxWidth: 420 }}>
            <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 28, margin: 0 }}>Aplikasi tidak dapat dimuat</h1>
            <p style={{ color: '#64748b', fontSize: 14 }}>
              Terjadi kesalahan pada sistem. Coba muat ulang, atau hubungi petugas pengelola sistem.
            </p>
            <button
              onClick={() => reset()}
              style={{ marginTop: 16, padding: '10px 18px', border: 0, borderRadius: 6, background: '#2F4BD6', color: '#fff', fontSize: 14, cursor: 'pointer' }}
            >
              Coba lagi
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

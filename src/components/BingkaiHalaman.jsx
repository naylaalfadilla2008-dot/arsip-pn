'use client';

import { usePathname } from 'next/navigation';

// Warna area isi mengikuti bagian aplikasi yang sedang dibuka (sama dengan warna menu di sidebar).
const AKSEN = [
  ['/surat-masuk', 'aqua'],
  ['/surat-keluar', 'coral'],
  ['/arsip', 'violet'],
  ['/petugas', 'sun'],
];

export default function BingkaiHalaman({ children }) {
  const path = usePathname();
  const aksen = AKSEN.find(([h]) => path === h || path.startsWith(h + '/'))?.[1] ?? 'indigo';

  return (
    <main data-aksen={aksen} className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-8">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  );
}

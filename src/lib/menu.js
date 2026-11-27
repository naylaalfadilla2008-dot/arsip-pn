export function menuFor(peran) {
  if (peran === 'petugas') {
    return [
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/surat-masuk', label: 'Surat Masuk' },
      { href: '/surat-keluar', label: 'Surat Keluar' },
      { href: '/arsip', label: 'Arsip Surat' },
      { href: '/petugas', label: 'Manajemen Petugas' },
      { href: '/profil', label: 'Profil Saya' },
    ];
  }
  return [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/surat-masuk', label: 'Surat Masuk' },
    { href: '/surat-keluar', label: 'Surat Keluar' },
    { href: '/profil', label: 'Profil Saya' },
  ];
}

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** '2026-11-18' -> '18 Nov 2026' (tanpa konversi zona waktu) */
export function tglIndo(s) {
  if (!s) return '—';
  const [y, m, d] = String(s).slice(0, 10).split('-');
  return `${Number(d)} ${BULAN[Number(m) - 1]} ${y}`;
}

/** '2026-11-18 10:30:00' -> '18 Nov 2026, 10:30' */
export function waktuIndo(s) {
  if (!s) return '—';
  return `${tglIndo(s)}, ${String(s).slice(11, 16)}`;
}

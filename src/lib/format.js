const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function tglIndo(s) {
  if (!s) return "—";

  let y, m, d;

  if (s instanceof Date) {
    y = s.getFullYear();
    m = s.getMonth() + 1;
    d = s.getDate();
  } else {
    const cocok = String(s)
      .slice(0, 10)
      .match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!cocok) return "—";

    [, y, m, d] = cocok;
    y = Number(y);
    m = Number(m);
    d = Number(d);
  }

  if (m < 1 || m > 12 || d < 1 || d > 31) return "—";

  return `${d} ${BULAN[m - 1]} ${y}`;
}

export function waktuIndo(s) {
  if (!s) return "—";

  if (s instanceof Date) {
    const tanggal = tglIndo(s);
    const jam = String(s.getHours()).padStart(2, "0");
    const menit = String(s.getMinutes()).padStart(2, "0");
    return `${tanggal}, ${jam}:${menit}`;
  }

  return `${tglIndo(s)}, ${String(s).slice(11, 16)}`;
}

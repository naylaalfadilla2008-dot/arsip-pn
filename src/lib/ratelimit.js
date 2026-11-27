// Pembatas percobaan login yang gagal. Disimpan di memori server (hilang saat server dimulai ulang,
// itu wajar untuk keperluan ini). Hanya dipakai di route handler (Node), bukan di middleware.
const g = globalThis;
const store = g.__loginGagal ?? (g.__loginGagal = new Map());

export const JENDELA_MS = 15 * 60 * 1000; // 15 menit

/** Apakah kunci ini sedang diblokir? Hasil: { diblokir, detik } */
export function cekBatas(kunci, maks, sekarang = Date.now()) {
  const e = store.get(kunci);
  if (!e) return { diblokir: false };
  if (sekarang > e.reset) {
    store.delete(kunci);
    return { diblokir: false };
  }
  if (e.jumlah >= maks) return { diblokir: true, detik: Math.ceil((e.reset - sekarang) / 1000) };
  return { diblokir: false };
}

export function catatGagal(kunci, sekarang = Date.now()) {
  let e = store.get(kunci);
  if (!e || sekarang > e.reset) e = { jumlah: 0, reset: sekarang + JENDELA_MS };
  e.jumlah += 1;
  store.set(kunci, e);
  if (store.size > 5000) {
    for (const [k, v] of store) if (sekarang > v.reset) store.delete(k);
  }
}

export function hapusCatatan(kunci) {
  store.delete(kunci);
}

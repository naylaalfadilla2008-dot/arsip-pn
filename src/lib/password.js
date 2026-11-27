import { randomInt } from 'crypto';

// Tanpa karakter yang mirip (0/O, 1/l/I) supaya mudah dibaca
const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const ANGKA = '23456789';

/** Password sementara 10 karakter, dijamin ada huruf dan angka. */
export function buatPasswordSementara(panjang = 10) {
  const semua = HURUF + ANGKA;
  const pilih = (set) => set[randomInt(set.length)];
  const chars = [pilih(HURUF), pilih(ANGKA)];
  while (chars.length < panjang) chars.push(pilih(semua));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

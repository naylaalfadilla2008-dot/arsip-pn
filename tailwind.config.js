/** @type {import('tailwindcss').Config} */
// PALET TAMPILAN — tiap warna punya tugas:
//   indigo (kobalt) : warna utama — tombol, tautan, fokus, kerangka
//   aqua            : Surat Masuk
//   coral           : Surat Keluar
//   violet          : Arsip Surat
//   sun (kuning)    : perhatian — Manajemen Petugas, hal yang belum diproses
// Ingin mengganti warna? Ubah nilai skala di bawah ini saja, semua halaman ikut berubah.
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F7FD', // latar halaman
        ink: '#141A47',   // teks gelap pada permukaan berwarna terang
        indigo: {
          50: '#EEF1FF', 100: '#DDE3FF', 200: '#BBC7FF', 300: '#8FA2FF', 400: '#6178F5',
          500: '#4560EA', 600: '#2F4BD6', 700: '#2339B0', 800: '#1C2D8A', 900: '#16226A',
        },
        aqua: { 50: '#ECFAFC', 100: '#D8F4F8', 200: '#A9E7EF', 400: '#2CC3D5', 500: '#17A9BC', 700: '#0B6B7A' },
        coral: { 50: '#FFF3F1', 100: '#FFE4DF', 200: '#FFC3B9', 400: '#FF7A66', 500: '#F25C47', 700: '#B3301F' },
        violet: { 50: '#F5F3FF', 100: '#ECE8FF', 200: '#D3CAFF', 400: '#8F78FF', 500: '#7358F0', 700: '#5B3FD0' },
        sun: { 50: '#FFFAE8', 100: '#FFF3CC', 200: '#FFE699', 400: '#FFC93C', 500: '#F5B50F', 700: '#8A6100' },
      },
      fontFamily: {
        serif: ['Cambria', 'Georgia', '"Times New Roman"', 'serif'],
      },
    },
  },
  plugins: [],
};

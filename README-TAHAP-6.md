# Tahap 6 — Percantik Tampilan

Hanya mengubah tampilan. Tidak ada dependensi baru (**tidak perlu `npm install`**), tidak ada
perubahan database, dan tidak ada perubahan logika. Tidak memakai font dari internet, jadi tetap
aman di jaringan yang kurang stabil.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`. Bila warna belum berubah, tekan `Ctrl + Shift + R` di browser.
(Tahap 1 sampai 5 harus sudah terpasang.)

## Arah desain
Nuansa **buku besar arsip**: hijau tua (teal) sebagai warna utama, kuningan sebagai aksen kecil,
latar kertas abu kehijauan. Judul halaman memakai huruf serif (Cambria/Georgia) seperti dokumen,
isi dan tabel memakai huruf sans (Segoe UI). Angka di tabel rata (tabular) agar nomor surat mudah dibandingkan.

- **Login**: panel kiri bergaris tulis seperti halaman buku besar dengan garis margin kuningan.
- **Sidebar**: gelap, dengan ikon tiap menu, penanda menu aktif berwarna kuningan, dan kartu pengguna.
  Tetap menempel saat halaman di-scroll.
- **Dashboard petugas**: statistik dalam satu panel bergaris, tombol pintas Tambah Surat Masuk/Keluar,
  daftar surat masuk dan keluar terbaru, dan pemberitahuan bila ada surat masuk yang belum didisposisikan.
- **Dashboard kepala divisi**: statistik, daftar surat terbaru dengan status baca.
- **Tabel**: header tanpa huruf kapital semua, baris menyorot saat disentuh kursor.
- Sudut membulat lebih kecil dan bayangan dihilangkan agar tampil lebih tenang.
- Fokus keyboard terlihat jelas, dan animasi mati otomatis bila sistem meminta "kurangi gerakan".

## Mengganti warna
Semua warna ada di **`tailwind.config.js`**:
- `indigo`  = warna utama (tombol, tautan, fokus). Nama "indigo" dipertahankan agar halaman lama tidak perlu diubah;
  isinya sekarang skala hijau tua.
- `ink`     = warna sidebar dan panel login.
- `brass`   = aksen kuningan.
- `paper`   = latar halaman.
Contoh: ingin biru tua? Ganti nilai `ink` dan seluruh skala `indigo` dengan skala biru, simpan, selesai.

## Cek tampilan
- [ ] `/login` di layar lebar: panel kiri gelap bergaris tipis dengan garis kuningan; di HP hanya formulir
- [ ] Setelah login: sidebar gelap berikon; menu aktif bergaris kuningan; sidebar tidak ikut bergeser saat scroll
- [ ] Dashboard petugas: panel 4 statistik, dua daftar terbaru, tombol Tambah di kanan
- [ ] Kartu kuning "surat masuk belum didisposisikan" muncul bila ada surat tanpa disposisi, dan hilang bila semua sudah
- [ ] Halaman Surat Masuk, Surat Keluar, Arsip, Manajemen Petugas: header tabel biasa (bukan huruf kapital)
- [ ] Label Masuk (biru baja) dan Keluar (ungu) di Arsip terbaca jelas
- [ ] Lonceng notifikasi kepala divisi tetap berfungsi
- [ ] Perkecil jendela browser: sidebar menjadi bar di atas dan tabel bisa digeser ke samping

## File yang berubah/baru
```
tailwind.config.js                      palet warna dan huruf serif
src/app/globals.css                     gaya dasar, tombol, input, kartu
src/app/layout.jsx                      latar halaman
src/components/Sidebar.jsx              sidebar baru berikon
src/components/StatCard.jsx             sel statistik
src/components/StatStrip.jsx   (baru)   panel statistik bergaris
src/app/login/page.jsx                  halaman login
src/app/(app)/layout.jsx                bingkai konten
src/app/(app)/dashboard/page.jsx        dashboard petugas & kepala divisi
src/app/(app)/{petugas,surat-masuk,surat-keluar,arsip}/page.jsx   hanya gaya header tabel
```

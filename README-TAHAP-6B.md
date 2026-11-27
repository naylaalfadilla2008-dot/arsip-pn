# Tahap 6B — Palet Warna Baru + Login Baru

Revisi dari Tahap 6: hijau diganti palet yang lebih segar dan berwarna, dan halaman login dirancang ulang.
Hanya tampilan. Tidak ada dependensi baru (**tidak perlu `npm install`**), tidak ada perubahan database.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`, lalu tekan `Ctrl + Shift + R` di browser.
(Tahap 1 sampai 6 harus sudah terpasang.)

## Warna punya arti
| Warna | Dipakai untuk |
|-------|---------------|
| Kobalt (biru) | warna utama: tombol, tautan, kolom yang sedang diisi, kerangka |
| Aqua (biru kehijauan muda) | Surat Masuk |
| Coral (merah jingga) | Surat Keluar |
| Violet (ungu) | Arsip Surat |
| Kuning | perhatian: Manajemen Petugas, surat yang belum diproses |
Warna yang sama muncul konsisten di sidebar, kartu statistik, label di Arsip, dan daftar terbaru di dashboard,
jadi pengguna cukup melihat warna untuk tahu jenis suratnya.

## Yang berubah
- **Login**: panel kiri biru kobalt berisi tumpukan lima map arsip berwarna, matahari kuning kecil,
  dan deretan penanda fitur. Panel kanan putih dengan lima garis warna di atas. Kolom password punya tombol
  Tampilkan di dalam kolom, dan kotak pesan error serta kotak "lupa password" memakai warna coral dan kuning.
  Di HP, panel kiri disembunyikan dan hanya formulir yang tampil.
- **Sidebar**: terang, dengan lima garis warna di bagian atas dan ikon berwarna per menu.
  Menu aktif ditandai garis dan latar sewarna ikonnya.
- **Dashboard**: tiap statistik punya garis atas berwarna (masuk aqua, keluar coral, pengguna violet, bulan ini kuning),
  kartu "Surat masuk terbaru" bergaris aqua dan "Surat keluar terbaru" bergaris coral.
- **Arsip**: label Masuk berwarna aqua, label Keluar berwarna coral.
- Latar halaman berubah menjadi putih kebiruan yang sangat muda.

## Mengganti warna
Semua warna ada di **`tailwind.config.js`** dan sudah diberi keterangan:
`indigo` (utama), `aqua`, `coral`, `violet`, `sun`, `paper` (latar), `ink` (teks gelap).
Ganti nilai skalanya, simpan, dan semua halaman ikut berubah.
Catatan: untuk teks, gunakan angka 700 yang cukup gelap agar terbaca; angka 100 dan 50 untuk latar muda.

## Cek tampilan
- [ ] `/login` layar lebar: panel kiri biru dengan lima map warna di bagian bawah; panel kanan putih
- [ ] Salah memasukkan password: pesan error berlatar coral muda
- [ ] `/login` di HP atau jendela sempit: hanya formulir dengan logo di atas
- [ ] Sidebar terang dengan ikon berwarna; klik tiap menu, tanda aktif sewarna ikonnya
- [ ] Dashboard petugas: empat statistik dengan garis atas empat warna berbeda
- [ ] Arsip Surat: label Masuk (aqua) dan Keluar (coral) terbaca jelas
- [ ] Tombol dan tautan di semua halaman berwarna biru kobalt, tidak ada sisa hijau
- [ ] Ikon lonceng dan pop-up notifikasi kepala divisi tetap normal

## File yang berubah
```
tailwind.config.js                    palet baru
src/app/globals.css                   warna sorot baris tabel
src/app/login/page.jsx, LoginForm.jsx login baru
src/components/Sidebar.jsx            sidebar terang berwarna
src/components/StatCard.jsx           garis atas berwarna per statistik
src/app/(app)/dashboard/page.jsx      warna kategori
src/app/(app)/arsip/page.jsx          warna label Masuk/Keluar
```

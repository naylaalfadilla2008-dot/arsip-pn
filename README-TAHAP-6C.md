# Tahap 6C — Warna Area Isi + Login Disederhanakan

Revisi tampilan dari Tahap 6B. Hanya tampilan: tidak ada dependensi baru (**tidak perlu `npm install`**)
dan tidak ada perubahan database. Warna yang sudah ada (kobalt, aqua, coral, violet, kuning) dipertahankan.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`, lalu tekan `Ctrl + Shift + R` di browser.
(Tahap 6B harus sudah terpasang.)

## Yang berubah
**Login**: deretan penanda warna (Surat masuk, Surat keluar, Disposisi, Arsip) dihapus.
Tumpukan map berwarna, judul, dan teks penjelasnya tetap.

**Area isi di sebelah kanan sidebar kini ikut berwarna**, mengikuti bagian yang sedang dibuka
(sama dengan warna menu di sidebar):

| Bagian | Warna area isi |
|--------|----------------|
| Dashboard, Profil Saya | biru kobalt muda |
| Surat Masuk | aqua muda |
| Surat Keluar | coral muda |
| Arsip Surat | violet muda |
| Manajemen Petugas | kuning muda |

Yang berwarna di tiap bagian (dibuat tenang, kartu dan tabel tetap putih agar mudah dibaca):
- latar halaman berupa warna pastel yang sangat muda
- garis warna pendek di atas judul halaman
- baris judul kolom tabel berwarna pastel
- tombol utama (Simpan, Tambah, Disposisikan, dll.) memakai warna bagiannya
- kolom isian yang sedang diisi bersorot warna bagiannya
- baris tabel menyorot dengan warna pastel saat disentuh kursor
Dashboard tetap memakai garis atas berwarna di tiap statistik seperti sebelumnya.

## Mengganti warna
Warna latar dan aksen per bagian ada di bagian bawah **`src/app/globals.css`**
(blok `main[data-aksen='aqua'] { ... }` dan seterusnya). Pemetaan halaman ke warna ada di
**`src/components/BingkaiHalaman.jsx`**. Warna dasar (skala aqua, coral, dst.) tetap di `tailwind.config.js`.

## Cek tampilan
- [ ] `/login`: tidak ada lagi pil warna di bawah teks penjelasan; map berwarna tetap di bagian bawah panel kiri
- [ ] Dashboard: latar biru muda; judul punya garis biru pendek di atasnya
- [ ] Surat Masuk: latar aqua muda, kepala tabel aqua, tombol "Tambah Surat" berwarna aqua tua
- [ ] Surat Keluar: latar coral muda dan tombol coral
- [ ] Arsip Surat: latar violet muda
- [ ] Manajemen Petugas: latar kuning muda; tombol kuning bertulisan gelap
- [ ] Klik kolom isian di form Tambah Surat Masuk: bingkainya bersorot aqua
- [ ] Berpindah antar menu: warna area isi berganti mengikuti menu
- [ ] Kepala divisi: lonceng notifikasi tetap tampil dan berfungsi

## File yang berubah/baru
```
src/app/login/page.jsx                 penanda warna dihapus
src/app/globals.css                    warna per bagian
src/components/BingkaiHalaman.jsx      (baru) memilih warna sesuai halaman
src/app/(app)/layout.jsx               memakai BingkaiHalaman
```

# Tahap 5 — Disposisi, Notifikasi, Akses Kepala Divisi, Arsip Surat

Tidak ada dependensi baru (**tidak perlu `npm install`**) dan **tidak ada perubahan database**
(tabel `disposisi` dan view `v_arsip_surat` sudah dibuat sejak Tahap 1).

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`
(Tahap 1 sampai 4 harus sudah terpasang.)

File lama yang tertimpa (semuanya hanya ditambah fitur disposisi/notifikasi):
`src/app/(app)/layout.jsx`, `src/app/(app)/dashboard/page.jsx`, `src/app/(app)/surat-masuk/SuratMasukForm.jsx`,
`src/app/(app)/surat-masuk/baru/page.jsx`, `src/app/(app)/surat-masuk/[id]/page.jsx`,
`src/app/api/surat-masuk/route.js`, `README.md`.

## Yang baru
**Disposisi (petugas)**
- Di halaman **detail surat masuk**: kartu Disposisi berisi daftar penerima + status baca, dan pilihan
  kepala divisi + tombol **Disposisikan**. Satu surat bisa diteruskan ke lebih dari satu kepala divisi,
  tetapi tidak dua kali ke kepala divisi yang sama.
- Di form **Tambah Surat Masuk**: pilihan "Teruskan kepada Kepala Divisi (opsional)". Bila dipilih, tombol
  berubah menjadi **Simpan & Disposisikan**.
- Hanya kepala divisi yang AKTIF yang bisa dipilih. Kolom Status Disposisi di daftar surat masuk kini terisi.

**Kepala Divisi**
- **Notifikasi**: ikon lonceng dengan angka di atas halaman. Pop-up surat belum dibaca muncul otomatis
  sekali per sesi browser, dan muncul lagi bila ada surat baru (dicek tiap 30 detik).
- Membuka detail surat otomatis mengubah status menjadi "Sudah dibaca" (waktu baca tercatat).
- **Dashboard**: jumlah surat, belum/sudah dibaca, dan 5 surat terbaru, plus tautan ke Arsip Surat.

**Arsip Surat** (`/arsip`, petugas dan kepala divisi)
- Gabungan surat masuk + surat keluar dari view `v_arsip_surat`, dengan label Masuk/Keluar.
- Pencarian (nomor surat, pengirim/tujuan, perihal), filter jenis surat dan tanggal surat, 10 per halaman.
- Hanya melihat. Tautan Lihat membuka detail di menu Surat Masuk/Surat Keluar.
- **Hak akses kepala divisi** (keputusan saya, karena PRD hanya menulis "sesuai hak akses"): arsip kepala divisi
  hanya berisi surat masuk yang didisposisikan kepadanya. Surat keluar tidak ditampilkan.

## Cek hasil
Login petugas (`petugas@nsprime.co.id`):
- [ ] Tambah surat masuk baru, pilih "IT dan Teknologi" → tombol jadi "Simpan & Disposisikan" → di detail,
      kartu Disposisi menampilkan Kepala Divisi IT, status "Belum dibaca"
- [ ] Di detail surat lain, pilih Marketing lalu Disposisikan → muncul di daftar penerima
- [ ] Disposisikan lagi ke kepala divisi yang sama tidak mungkin (sudah hilang dari pilihan)
- [ ] Daftar Surat Masuk: kolom status berubah menjadi "Belum dibaca" + nama divisi tujuan
- [ ] `/arsip`: surat masuk dan keluar tampil bersama; coba filter jenis, cari, filter tanggal
Login kepala divisi IT (`kadiv.it@nsprime.co.id`):
- [ ] Pop-up "n surat masuk belum dibaca" muncul; lonceng berangka; tutup lalu klik lonceng membuka lagi
- [ ] Dashboard menampilkan angka dan daftar surat terbaru
- [ ] `/surat-masuk` hanya berisi surat untuk IT; tidak ada tombol Tambah/Ubah
- [ ] Buka satu surat → status "Sudah dibaca", angka lonceng berkurang
- [ ] Buka lampiran dari surat itu → bisa; ketik alamat surat divisi lain → "tidak ditemukan"
- [ ] `/arsip`: hanya surat masuk untuk IT, tanpa filter jenis
- [ ] Login lagi di jendela lain sebagai petugas, disposisikan surat baru ke IT → dalam ±30 detik pop-up
      muncul lagi di jendela kepala divisi

## File baru
```
src/lib/disposisi.js
src/components/NotifikasiKadiv.jsx
src/app/api/notifikasi/route.js
src/app/api/surat-masuk/[id]/disposisi/route.js
src/app/(app)/arsip/page.jsx
src/app/(app)/surat-masuk/[id]/DisposisiForm.jsx
```

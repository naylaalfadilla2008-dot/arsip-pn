# Tahap 4 — Surat Keluar

Tidak ada dependensi baru (**tidak perlu `npm install`**) dan **tidak ada perubahan database**.
File lama yang tertimpa: `jsconfig.json` (menghilangkan peringatan `baseUrl` di VS Code),
`src/lib/validators-surat.js` (ditambah skema surat keluar), dan `README.md`.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`
(Tahap 1 sampai 3 harus sudah terpasang.)

## Yang baru
- **Daftar Surat Keluar** (`/surat-keluar`): pencarian (nomor surat / tujuan / perihal), filter tanggal surat
  (dari–sampai), 10 surat per halaman, tautan Lihat dan Ubah.
- **Tambah / Ubah surat keluar**: nomor surat unik, petugas pencatat tercatat otomatis.
  Kolom Tanggal Diterima tidak ada (sesuai PRD).
- **Lampiran**: aturan sama dengan surat masuk (PDF/JPG/PNG, maks. 5 MB, dicek dari isi file),
  disimpan di `uploads/keluar/`.
- **Detail surat keluar** (`/surat-keluar/{id}`): semua data, Buka/Unduh lampiran.
- Hanya **Petugas** yang dapat mengakses Surat Keluar (menu tidak tampil untuk Kepala Divisi, dan
  alamatnya dialihkan ke dashboard). Surat tidak bisa dihapus.

## Cek hasil (login sebagai petugas)
- [ ] `/surat-keluar` kosong: tertulis "Belum ada surat keluar."
- [ ] Tambah surat tanpa lampiran → tersimpan, masuk ke detail
- [ ] Tambah surat dengan lampiran PDF dan gambar → Buka/Unduh berfungsi
- [ ] Lampiran bukan PDF/JPG/PNG atau lebih dari 5 MB → ditolak
- [ ] Nomor surat sama dengan surat keluar lain → "Nomor surat sudah terdaftar."
- [ ] Nomor surat yang sama dengan SURAT MASUK boleh dipakai (nomor unik per tabel)
- [ ] Ubah surat: ganti lampiran, hapus lampiran (centang)
- [ ] Cari dan filter tanggal; lebih dari 10 surat → halaman berikutnya
- [ ] Dashboard: Total Surat Keluar dan Surat Bulan Ini bertambah
- [ ] Login kepala divisi, ketik `/surat-keluar` di alamat → kembali ke dashboard
- [ ] VS Code: peringatan `baseUrl` di jsconfig.json hilang (bila perlu restart TS Server)

## File baru
```
src/app/api/surat-keluar/            route.js (tambah), [id]/route.js (ubah)
src/app/api/lampiran/keluar/[id]/    route.js (buka/unduh lampiran, hanya petugas)
src/app/(app)/surat-keluar/          page.jsx, SuratKeluarForm.jsx, baru/, [id]/ (detail), [id]/ubah/
```

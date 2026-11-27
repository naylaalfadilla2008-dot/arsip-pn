# Tahap 3 — Surat Masuk

Tidak ada dependensi baru (**tidak perlu `npm install`**) dan **tidak ada perubahan database**.
Zip ini hanya berisi file BARU + `README.md` (tabel status). Tidak ada file lama yang berubah selain itu.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru (mis. Desktop), lalu salin SEMUA isi folder `arsip-surat` di dalamnya
   ke folder proyek Anda, pilih **Replace / Timpa** bila ditanya.
3. Jalankan lagi: `npm run dev`

## Yang baru
- **Daftar Surat Masuk** (`/surat-masuk`): pencarian (nomor surat / pengirim / perihal), filter tanggal diterima
  (dari–sampai), 10 surat per halaman, kolom Status Disposisi, tautan Lihat dan Ubah.
- **Tambah / Ubah surat**: nomor surat unik, petugas pencatat tercatat otomatis, tanggal diterima terisi hari ini.
- **Lampiran**: PDF, JPG, atau PNG maksimal 5 MB. Jenis file dicek dari isinya, bukan dari nama file.
  Saat mengubah surat, lampiran bisa diganti atau dihapus.
- **Detail surat** (`/surat-masuk/{id}`): semua data, tombol Buka/Unduh lampiran (gambar langsung tampil),
  dan daftar disposisi.
- Surat **tidak bisa dihapus** (sesuai PRD: hanya lihat, tambah, ubah).
- **Kepala Divisi** melihat daftar yang sama tetapi hanya surat yang didisposisikan kepadanya, tanpa tombol
  tambah/ubah. Membuka detail menandainya "sudah dibaca". Tombol Disposisi untuk petugas hadir di Tahap 5.

Lampiran tersimpan di folder `uploads/masuk/` (nama file acak). Folder ini jangan dihapus dan masukkan ke jadwal backup.

## Cek hasil (login sebagai petugas)
- [ ] `/surat-masuk` kosong: tertulis "Belum ada surat masuk."
- [ ] Tambah surat tanpa lampiran → tersimpan, masuk ke halaman detail
- [ ] Tambah surat dengan lampiran PDF → di detail ada Buka dan Unduh; Buka menampilkan PDF
- [ ] Tambah surat dengan lampiran gambar PNG/JPG → gambar tampil di detail
- [ ] Pilih file .docx/.txt, atau file lebih dari 5 MB → ditolak dengan pesan jelas
- [ ] Ganti nama file .exe/.zip menjadi .pdf lalu unggah → tetap ditolak
- [ ] Tambah surat dengan nomor surat yang sama → "Nomor surat sudah terdaftar."
- [ ] Tanggal diterima lebih awal dari tanggal surat → ditolak
- [ ] Ubah surat: ganti lampiran, lalu hapus lampiran (centang) → sesuai
- [ ] Cari memakai sebagian nomor surat / pengirim / perihal; filter rentang tanggal; coba lebih dari 10 surat untuk halaman
- [ ] Kolom Status Disposisi semua "Belum didisposisi" (normal sampai Tahap 5)
- [ ] Dashboard: kartu Total Surat Masuk dan Surat Bulan Ini bertambah

Uji akses kepala divisi (opsional, tanpa menunggu Tahap 5): di phpMyAdmin tambahkan satu baris tabel `disposisi`
(surat_masuk_id = id surat, dari_user_id = id petugas, kepala_divisi_id = id kadiv.it). Login `kadiv.it@nsprime.co.id`:
surat itu muncul "Belum dibaca"; setelah dibuka menjadi "Sudah dibaca"; surat lain tidak terlihat.

## File baru
```
src/lib/             format.js, upload.js, validators-surat.js
src/components/      Pagination.jsx
src/app/api/surat-masuk/            route.js (tambah), [id]/route.js (ubah)
src/app/api/lampiran/masuk/[id]/    route.js (buka/unduh lampiran, wajib login)
src/app/(app)/surat-masuk/          page.jsx, SuratMasukForm.jsx, baru/, [id]/ (detail), [id]/ubah/
```

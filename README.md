# Arsip Surat — PT. NS Prime Indonesia (Next.js + MySQL)

Dibangun bertahap dari PRD v1.0. Setiap tahap = 1 file zip.

| Tahap | Isi | Status |
|-------|-----|--------|
| 1 | Setup proyek, database (4 tabel + view), login/logout, middleware peran, layout sidebar, dashboard | selesai |
| 2 | Profil Saya (ubah data, ganti password) + Manajemen Petugas (CRUD akun, reset password, aktif/nonaktif, wajib ganti password) | selesai |
| 3 | Surat Masuk: daftar, cari, filter tanggal, tambah/ubah, unggah lampiran | selesai |
| 4 | Surat Keluar: daftar, cari, filter tanggal, tambah/ubah, unggah lampiran | selesai |
| 5 | Disposisi, notifikasi belum dibaca (pop-up), akses Kepala Divisi, Arsip Surat (UNION) | selesai |
| 6 | Percantik tampilan (6, 6B, 6C) dan perubahan alur disposisi / surat keluar per divisi (6D) | selesai |
| 7 | Penyempurnaan: kartu dashboard bisa diklik, pembatas login, halaman error, middleware, pengujian akhir, build produksi, panduan deploy | **ini** |

**Cara memakai zip tahap berikutnya:** tahap 2 dst. hanya berisi file baru/berubah.
Ekstrak dan *timpa* ke folder proyek yang sama. Jalankan `npm install` jika `package.json` ikut berubah.

---

## Kebutuhan
- Node.js 20 atau lebih baru
- MySQL 8 (atau MariaDB 10.4+, mis. dari XAMPP) yang sedang berjalan

## Langkah Tahap 1
1. Ekstrak zip, buka terminal di folder `arsip-surat`.
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Salin pengaturan lalu isi:
   ```bash
   cp .env.example .env        # Windows: copy .env.example .env
   ```
   Isi `DB_USER` / `DB_PASSWORD` sesuai MySQL Anda, dan **`SESSION_SECRET`**:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Tempel hasilnya ke `SESSION_SECRET=`.
4. Buat database dan tabel:
   ```bash
   npm run db:init
   ```
   (Alternatif: impor `db/schema.sql` lewat phpMyAdmin.)
5. Isi akun contoh:
   ```bash
   npm run db:seed
   ```
6. Jalankan:
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000

## Akun contoh (dari seed)
| Peran | Email | Password |
|-------|-------|----------|
| Petugas | petugas@nsprime.co.id | Petugas#12345 |
| Kepala Divisi (IT) | kadiv.it@nsprime.co.id | Kadiv#12345 |
| Kepala Divisi lain | kadiv.marketing / kadiv.keuangan / kadiv.sdm / kadiv.kerjasama @nsprime.co.id | Kadiv#12345 |

## Cek hasil Tahap 1
- [ ] Buka `/` tanpa login → diarahkan ke `/login`
- [ ] Login salah → pesan error, tetap di halaman login
- [ ] Login petugas → dashboard 4 kartu (semua 0), sidebar 6 menu
- [ ] Login kepala divisi → dashboard 3 kartu, sidebar 4 menu
- [ ] Menu lain menampilkan "Halaman belum tersedia" (normal, dikerjakan tahap berikut)
- [ ] Tombol Keluar → kembali ke `/login`; membuka `/dashboard` lagi ditolak
- [ ] Di MySQL: ubah `users.status` jadi `nonaktif` → refresh halaman → langsung terlempar ke login

## Struktur
```
db/schema.sql            skema MySQL (tabel + view v_arsip_surat)
scripts/                 db-init.js, seed.js
middleware.js            penjaga sesi (lapisan 1)
src/lib/                 db.js, session.js (JWT), auth.js (requireUser), menu.js
src/app/login            halaman login
src/app/api/auth         login & logout
src/app/(app)            area setelah login (layout sidebar, dashboard)
src/components           Sidebar, StatCard
uploads/                 folder lampiran (dipakai mulai tahap 3)
```

## Catatan keputusan (PRD bagian 13 masih "perlu keputusan")
Dipakai asumsi berikut, mudah diubah nanti:
1. Lampiran: PDF/JPG/PNG, maks. 5 MB.
2. Notifikasi kepala divisi: di dalam aplikasi (pop-up + ikon di dashboard), tanpa email.
3. Lupa password: direset oleh petugas lewat Manajemen Petugas (password sementara + wajib ganti).
4. Kepala divisi boleh melihat dan mengunduh lampiran surat yang ditujukan ke divisinya.
5. Target performa/uptime belum ditetapkan.

## Keamanan yang sudah ada
Password di-hash bcrypt • sesi JWT di cookie httpOnly • akun nonaktif langsung ditolak (status dicek ke DB tiap request) • query berparameter • validasi input dengan zod.
Saat deploy lewat HTTPS, set `COOKIE_SECURE=true`.

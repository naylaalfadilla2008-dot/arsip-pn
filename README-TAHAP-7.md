# Tahap 7 — Penyempurnaan, Pengujian Akhir, Build Produksi

Tidak ada dependensi baru (**tidak perlu `npm install`**) dan **tidak ada perubahan database**.
Panduan memasang di server sungguhan ada di file terpisah: **`PANDUAN-DEPLOY.md`**.

## Cara memasang
1. Hentikan server (`Ctrl + C`).
2. Ekstrak zip ke folder baru, salin SEMUA isi folder `arsip-surat` di dalamnya ke folder proyek Anda
   (pilih **Replace / Timpa**).
3. **Hapus file lama `middleware.js` di folder utama proyek** (sejajar dengan `package.json`):
   ```powershell
   del middleware.js
   ```
   Versi baru ada di `src/middleware.js`. Penjelasannya di bagian "Perbaikan" di bawah.
4. Jalankan lagi: `npm run dev`, lalu `Ctrl + Shift + R` di browser.
(Tahap 1 sampai 6D harus sudah terpasang.)

## Yang baru
**Kartu dashboard bisa diklik** (tampil panah → di pojok kanan atas kartu, dan kartu menyorot saat disentuh kursor):

| Kartu | Tujuan |
|-------|--------|
| Petugas: Total surat masuk | Surat Masuk |
| Petugas: Total surat keluar | Surat Keluar |
| Petugas: Pengguna aktif | Manajemen Petugas, sudah difilter status Aktif |
| Petugas: Surat bulan ini | Arsip Surat, sudah difilter tanggal bulan berjalan |
| Petugas: kotak kuning "n surat belum didisposisikan" | Surat Masuk, filter "Belum didisposisi" |
| Kepala divisi: Surat masuk divisi | Surat Masuk |
| Kepala divisi: Belum dibaca | Surat Masuk, filter "Belum dibaca" |
| Kepala divisi: Sudah dibaca | Surat Masuk, filter "Sudah dibaca" |
| Kepala divisi: Surat keluar divisi | Surat Keluar |

Untuk itu daftar Surat Masuk mendapat filter baru **Status disposisi**
(petugas: Belum didisposisi / Belum dibaca / Sudah dibaca; kepala divisi: Belum dibaca / Sudah dibaca).

**Pembatas login**: 5 kali salah berturut-turut untuk satu email dari satu komputer, atau 20 kali dari satu komputer
dengan email apa pun, menutup percobaan login selama 15 menit dengan pesan "Terlalu banyak percobaan gagal. Coba lagi
dalam n menit." Login yang berhasil mereset hitungannya. Hitungan hilang bila server dimulai ulang.

**Halaman error rapi**: "Terjadi kesalahan" (dengan tombol Coba lagi), "Halaman tidak ditemukan" (di dalam
kerangka dengan sidebar), dan penanda "Memuat…" saat berpindah halaman.

**Header keamanan** tambahan di semua halaman (nosniff, anti-bingkai, kebijakan referrer).

## Perbaikan yang perlu Anda ketahui
File `middleware.js` (penjaga sesi lapisan pertama) sejak Tahap 1 diletakkan di folder utama. Karena proyek memakai
folder `src`, Next.js hanya membaca middleware dari `src/middleware.js`, jadi lapisan itu **sebenarnya tidak aktif**.
Keamanan tetap terjaga karena setiap halaman dan API memeriksa login sendiri, tetapi sekarang lapisan pertama
diaktifkan di tempat yang benar. Jika setelah pemasangan halaman terus berputar ke `/login`, hapus
`src/middleware.js`, mulai ulang server, dan kabari saya.

## PENGUJIAN AKHIR (alur lengkap, kerjakan berurutan)
Siapkan dua jendela: jendela biasa untuk petugas, jendela penyamaran (`Ctrl + Shift + N`) untuk kepala divisi.

**A. Akun dan keamanan**
- [ ] Login dengan password salah 5 kali → percobaan ke-6 menampilkan pesan terlalu banyak percobaan
- [ ] Login benar sebagai petugas (setelah menunggu, atau gunakan email lain) → dashboard
- [ ] Manajemen Petugas: tambah akun Kepala Divisi Marketing baru dengan password sementara
- [ ] Login akun baru itu di jendela penyamaran → dipaksa ke Profil Saya, ganti password, lalu masuk dashboard
- [ ] Nonaktifkan akun itu di jendela petugas → refresh di jendela penyamaran → terlempar ke login

**B. Surat masuk dan disposisi**
- [ ] Petugas: Tambah Surat Masuk dengan lampiran PDF → Simpan → muncul pesan hijau dan kartu Disposisi berbingkai kuning
- [ ] Disposisikan ke Kepala Divisi IT → bingkai kuning hilang, penerima muncul "Belum dibaca"
- [ ] Dashboard petugas: kartu "Total surat masuk" bertambah; klik kartunya → daftar Surat Masuk
- [ ] Kotak kuning "belum didisposisikan" muncul bila ada surat tanpa disposisi; klik → daftar terfilter
- [ ] Login kadiv.it → pop-up "1 surat masuk belum dibaca"; klik kartu "Belum dibaca" → daftar terfilter berisi surat itu
- [ ] Buka surat → status "Sudah dibaca"; kartu "Sudah dibaca" bertambah, "Belum dibaca" berkurang

**C. Surat keluar per divisi**
- [ ] Petugas: Tambah Surat Keluar dengan divisi IT dan Keuangan dicentang, plus satu surat tanpa divisi
- [ ] kadiv.it: menu Surat Keluar hanya menampilkan surat bertanda IT; lampirannya bisa dibuka
- [ ] kadiv.marketing: tidak melihat kedua surat itu; membuka alamatnya langsung → "Halaman tidak ditemukan"

**D. Arsip dan kartu dashboard**
- [ ] Petugas: Arsip Surat menampilkan masuk dan keluar bersama; filter jenis dan tanggal bekerja
- [ ] Klik kartu "Surat bulan ini" → Arsip dengan rentang tanggal bulan ini terisi
- [ ] Klik kartu "Pengguna aktif" → Manajemen Petugas berfilter Aktif
- [ ] Kepala divisi tidak punya menu Arsip Surat; mengetik `/arsip` → kembali ke dashboard

**E. Error dan tampilan**
- [ ] Ketik alamat ngawur, mis. `/halaman-apa-saja` → "Halaman tidak ditemukan" dengan sidebar
- [ ] Perkecil jendela ke ukuran HP: semua halaman tetap bisa dipakai, tabel bisa digeser ke samping
- [ ] Keluar lalu buka `/dashboard` → diarahkan ke login

## BUILD PRODUKSI (uji sebelum dipasang di server)
```powershell
npm run build
npm run start
```
`build` selesai dengan daftar halaman dan tanpa tulisan `Failed`. `start` menjalankan aplikasi di http://localhost:3000
dalam mode produksi (lebih cepat, tanpa hot-reload). Hentikan dengan `Ctrl + C`.
Saya tidak dapat menjalankan `npm run build` di lingkungan saya (tidak ada internet untuk memasang paket), jadi
langkah ini belum teruji di sisi saya. Bila ada error, kirim isi lengkapnya.

## File
```
PANDUAN-DEPLOY.md                          (baru)   README.md
next.config.js   .gitignore
src/middleware.js                          (baru, menggantikan middleware.js di folder utama)
src/lib/ratelimit.js                       (baru)
src/app/api/auth/login/route.js            pembatas login
src/app/error.jsx  global-error.jsx        (baru)
src/app/(app)/not-found.jsx  loading.jsx   (baru)
src/app/(app)/[...segment]/page.jsx        alamat tak dikenal -> halaman tidak ditemukan
src/components/StatCard.jsx                kartu yang bisa diklik
src/app/(app)/dashboard/page.jsx           tujuan kartu
src/app/(app)/surat-masuk/page.jsx         filter status disposisi
```

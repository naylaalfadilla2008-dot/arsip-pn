# Panduan Memasang di Server (Produksi)

Untuk menjalankan Arsip Surat PT. NS Prime Indonesia secara tetap di komputer/server kantor.
Semua perintah memakai PowerShell di folder proyek, kecuali disebutkan lain.

## 1. Persiapan server
- Node.js 20 atau lebih baru, dan MySQL 8 / MariaDB 10.4+ (boleh XAMPP) yang menyala otomatis saat komputer hidup.
- Salin folder proyek ke server (tanpa `node_modules` dan `.next`; keduanya dibuat ulang di server).
- Di folder proyek: `npm install`

## 2. Pengaturan `.env` untuk produksi
Salin dari `.env.example` lalu isi. Beda dari komputer pengembangan:
- **`SESSION_SECRET` baru** (jangan pakai yang sama dengan komputer pengembangan):
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- **`COOKIE_SECURE=true` hanya bila diakses lewat HTTPS.** Bila hanya lewat `http://` (jaringan kantor tanpa
  sertifikat), biarkan `false`, kalau tidak login tidak akan pernah berhasil.
- **Pakai akun MySQL khusus aplikasi**, bukan `root`. Jalankan di phpMyAdmin (tab SQL) atau klien MySQL:
  ```sql
  CREATE USER 'arsip'@'localhost' IDENTIFIED BY 'GantiDenganPasswordKuat';
  GRANT SELECT, INSERT, UPDATE, DELETE ON arsip_surat.* TO 'arsip'@'localhost';
  FLUSH PRIVILEGES;
  ```
  Lalu isi `DB_USER=arsip` dan `DB_PASSWORD=...` di `.env`. Perintah `db:init`, `db:migrate`, dan `db:seed`
  membuat/mengubah tabel, jadi jalankan memakai akun `root` (isi sementara di `.env`, lalu kembalikan ke `arsip`).
- `UPLOAD_DIR`: boleh diarahkan ke folder lain di disk yang lebih besar, mis. `D:/arsip-surat-uploads`.

## 3. Siapkan database dan akun
```powershell
npm run db:init       # membuat database dan tabel
npm run db:migrate    # menambah tabel surat_keluar_divisi
```
**Akun contoh jangan dipakai sungguhan.** `npm run db:seed` membuat akun dengan password yang diketahui umum.
Cara aman di produksi:
1. Jalankan `npm run db:seed` sekali, login sebagai `petugas@nsprime.co.id` (`Petugas#12345`).
2. Di **Profil Saya**, ganti nama, email, dan password menjadi milik petugas yang sebenarnya.
3. Di **Manajemen Petugas**, ubah email/nama kelima kepala divisi menjadi data asli, lalu **Reset Password**
   dan berikan password sementara ke masing-masing orang (wajib diganti saat login pertama).
4. Pastikan tidak ada lagi akun yang masih berpassword contoh.

## 4. Build dan jalankan
```powershell
npm run build
npm run start
```
Secara bawaan berjalan di port 3000. Agar bisa dibuka dari komputer lain di jaringan kantor:
```powershell
npm run start -- -H 0.0.0.0 -p 3000
```
lalu buka `http://ALAMAT-IP-SERVER:3000` dari komputer lain (cek alamat IP dengan `ipconfig`).
Izinkan port 3000 di Windows Firewall bila diblokir:
```powershell
New-NetFirewallRule -DisplayName "Arsip Surat" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow
```
(jalankan PowerShell sebagai Administrator).

## 5. Agar berjalan terus (tidak mati saat terminal ditutup)
Cara paling sederhana memakai **pm2**:
```powershell
npm install -g pm2
pm2 start npm --name arsip-surat -- start
pm2 save
pm2 status
```
Untuk menyala otomatis saat Windows hidup, pasang `pm2-windows-startup` (`npm i -g pm2-windows-startup`,
lalu `pm2-startup install`) atau buat tugas di **Task Scheduler** yang menjalankan `npm run start` saat komputer
dinyalakan. Perintah lain: `pm2 logs arsip-surat` (lihat log), `pm2 restart arsip-surat`, `pm2 stop arsip-surat`.

## 6. HTTPS dan nama domain (bila diakses dari luar kantor)
Jangan membuka port 3000 langsung ke internet. Pasang reverse proxy yang mengurus HTTPS, misalnya **Caddy**
(sertifikat otomatis). Contoh `Caddyfile`:
```
arsip.namaperusahaan.co.id {
    reverse_proxy localhost:3000
}
```
Setelah HTTPS aktif, ubah `COOKIE_SECURE=true` di `.env` lalu `pm2 restart arsip-surat`.
Reverse proxy juga meneruskan alamat IP asli pengunjung, yang dipakai pembatas percobaan login.

## 7. Backup (lakukan rutin, mis. tiap hari)
Ada dua bagian yang harus dicadangkan: **database** dan **folder `uploads`** (berisi semua lampiran).
```powershell
New-Item -ItemType Directory -Force backup | Out-Null
$t = Get-Date -Format yyyy-MM-dd
& "C:\xampp\mysql\bin\mysqldump.exe" -u root --default-character-set=utf8mb4 --result-file="backup\arsip_surat_$t.sql" arsip_surat
Compress-Archive -Path uploads\* -DestinationPath "backup\uploads_$t.zip" -Force
```
Catatan: gunakan `--result-file` seperti di atas, **jangan** `> berkas.sql`, karena PowerShell lama menyimpannya
dalam format yang rusak saat dipulihkan. Bila MySQL memakai password, tambahkan `-p` (nanti akan ditanya).
Salin folder `backup` secara berkala ke tempat lain (flashdisk, harddisk eksternal, atau penyimpanan cloud kantor);
cadangan yang hanya ada di komputer yang sama ikut hilang bila komputernya rusak. Anda bisa menjadwalkan perintah di
atas lewat Task Scheduler.

**Memulihkan:**
```powershell
& "C:\xampp\mysql\bin\mysql.exe" -u root arsip_surat -e "source backup/arsip_surat_2026-11-27.sql"
Expand-Archive backup\uploads_2026-11-27.zip -DestinationPath uploads -Force
```
(ganti tanggal dengan tanggal berkas cadangan Anda; database `arsip_surat` harus sudah ada, buat dengan `npm run db:init`).

## 8. Memperbarui aplikasi di kemudian hari
1. Lakukan backup (bagian 7).
2. `pm2 stop arsip-surat`
3. Salin file versi baru ke folder proyek (timpa).
4. Bila ada `package.json` yang berubah: `npm install`. Bila ada perubahan database: `npm run db:migrate`.
5. `npm run build`
6. `pm2 start arsip-surat` (atau `pm2 restart arsip-surat`)

## 9. Bila ada masalah
| Gejala | Penyebab dan solusi |
|--------|---------------------|
| Login selalu "Gagal masuk." | MySQL mati atau `.env` salah. Cek `pm2 logs arsip-surat`. |
| Login benar tapi langsung kembali ke halaman login | `COOKIE_SECURE=true` padahal diakses lewat `http://`. Ubah ke `false`, atau pasang HTTPS. |
| "Terlalu banyak percobaan gagal" | Tunggu 15 menit, atau mulai ulang aplikasi (`pm2 restart arsip-surat`) untuk mereset hitungan. |
| Lampiran tidak bisa dibuka setelah pindah server | Folder `uploads` belum ikut disalin, atau `UPLOAD_DIR` menunjuk lokasi lain. |
| Halaman Surat Keluar error | `npm run db:migrate` belum dijalankan. |
| Aplikasi tidak bisa dibuka dari komputer lain | Jalankan dengan `-H 0.0.0.0`, dan izinkan port di firewall (bagian 4). |
| Setelah memperbarui, tampilan lama masih muncul | Jalankan `npm run build` ulang, lalu `Ctrl + Shift + R` di browser. |

## 10. Daftar periksa sebelum dipakai sungguhan
- [ ] `SESSION_SECRET` baru dan unik
- [ ] Memakai akun MySQL khusus aplikasi, bukan `root`
- [ ] Password akun contoh sudah diganti, atau akunnya sudah diganti data asli
- [ ] `COOKIE_SECURE` sesuai (true bila HTTPS)
- [ ] Backup database dan `uploads` sudah dicoba, termasuk memulihkannya sekali
- [ ] Aplikasi menyala otomatis saat komputer server dihidupkan
- [ ] File `.env` tidak ikut tersalin ke tempat yang bisa dibaca orang lain

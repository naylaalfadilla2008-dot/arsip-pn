# Tahap 2 — Profil Saya + Manajemen Petugas

Tidak ada dependensi baru, jadi **tidak perlu `npm install` lagi** dan **tidak ada perubahan database**.

## Cara memasang
1. Hentikan server yang sedang jalan (`Ctrl + C` di terminal).
2. Ekstrak zip ini ke folder BARU (mis. di Desktop). Di dalamnya ada folder `arsip-surat`.
3. Salin SEMUA isi folder `arsip-surat` itu ke folder proyek Anda
   (`...\arsip-surat-tahap-1\arsip-surat`), pilih **Replace / Timpa** bila ditanya.
   Hanya 3 file lama yang tertimpa: `README.md`, `src/lib/auth.js`, `src/app/(app)/layout.jsx`.
   File `.env` Anda tidak tersentuh.
4. Jalankan lagi: `npm run dev`

## Yang baru
- **Profil Saya** (`/profil`): ubah nama & email, ganti password (password lama wajib benar).
- **Manajemen Petugas** (`/petugas`, hanya Petugas): daftar akun dengan pencarian, filter peran/status, dan halaman;
  tambah akun, ubah akun, reset password (muncul password sementara sekali), aktifkan/nonaktifkan. Akun tidak dihapus.
- **Wajib ganti password**: akun baru atau yang direset dipaksa ke `/profil` sampai password diganti.

## Aturan yang dijaga sistem
- Tidak bisa menonaktifkan akun sendiri atau mengubah peran sendiri.
- Selalu tersisa minimal 1 petugas aktif.
- Kepala Divisi wajib punya divisi; Petugas tidak punya divisi.
- Email unik. Password baru: min. 8 karakter, ada huruf dan angka.
- Kepala Divisi yang membuka `/petugas` diarahkan kembali ke dashboard.

## Cek hasil (centang satu per satu)
Login sebagai petugas (`petugas@nsprime.co.id`):
- [ ] `/profil`: ubah nama → simpan → nama di sidebar ikut berubah
- [ ] Ganti password dengan password lama salah → muncul error
- [ ] Ganti password benar, lalu keluar dan login dengan password baru
- [ ] `/petugas`: terlihat 6 akun; coba cari "marketing" dan filter peran/status
- [ ] Tambah akun baru (klik "Buat otomatis" untuk password), pilih Kepala Divisi tanpa divisi → ditolak
- [ ] Tambah akun dengan email yang sudah ada → "Email sudah terdaftar"
- [ ] Reset password sebuah akun → muncul password sementara
- [ ] Login memakai akun hasil reset → langsung dibawa ke `/profil`, menu lain mengarah balik ke `/profil` sampai password diganti
- [ ] Nonaktifkan sebuah akun → akun itu tidak bisa login; aktifkan lagi → bisa login
- [ ] Pada baris akun Anda sendiri tidak ada tombol Reset/Nonaktifkan
Login sebagai kepala divisi:
- [ ] Menu "Manajemen Petugas" tidak ada; mengetik `/petugas` di alamat → kembali ke dashboard

## Struktur file baru
```
src/lib/        constants.js, validators.js, password.js, petugas.js   (auth.js diubah)
src/components/ Alert.jsx
src/app/api/profil/            route.js, password/route.js
src/app/api/petugas/           route.js, [id]/route.js, [id]/status, [id]/reset-password
src/app/(app)/profil/          page.jsx, ProfilForms.jsx
src/app/(app)/petugas/         page.jsx, RowActions.jsx, PetugasForm.jsx, baru/, [id]/ubah/
```

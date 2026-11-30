require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const USERS = [
  { nama: 'Petugas Utama', email: 'petugas@nsprime.co.id', password: 'Petugas#12345', peran: 'petugas', divisi: null },
  { nama: 'Kepala Divisi IT dan Teknologi', email: 'kadiv.it@nsprime.co.id', password: 'Kadiv#12345', peran: 'kepala_divisi', divisi: 'IT dan Teknologi' },
  { nama: 'Kepala Divisi Marketing', email: 'kadiv.marketing@nsprime.co.id', password: 'Kadiv#12345', peran: 'kepala_divisi', divisi: 'Marketing' },
  { nama: 'Kepala Divisi Keuangan', email: 'kadiv.keuangan@nsprime.co.id', password: 'Kadiv#12345', peran: 'kepala_divisi', divisi: 'Keuangan' },
  { nama: 'Kepala Divisi SDM', email: 'kadiv.sdm@nsprime.co.id', password: 'Kadiv#12345', peran: 'kepala_divisi', divisi: 'SDM' },
  { nama: 'Kepala Divisi Kerjasama', email: 'kadiv.kerjasama@nsprime.co.id', password: 'Kadiv#12345', peran: 'kepala_divisi', divisi: 'Kerjasama' },
];
(async () => {
  await c.connect();
  for (const u of USERS) {
    const h = await bcrypt.hash(u.password, 10);
    await c.query(
      "INSERT INTO users (nama,email,password,peran,divisi,status,wajib_ganti_password) VALUES ($1,$2,$3,$4,$5,'aktif',false) ON CONFLICT (email) DO NOTHING",
      [u.nama, u.email, h, u.peran, u.divisi]
    );
    console.log('seeded', u.email);
  }
  await c.end();
})().catch((e) => { console.error(e.message); process.exit(1); });

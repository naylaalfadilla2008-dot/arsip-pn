-- Skema Postgres untuk Supabase
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  peran VARCHAR(20) NOT NULL CHECK (peran IN ('petugas','kepala_divisi')),
  divisi VARCHAR(30) CHECK (divisi IN ('IT dan Teknologi','Marketing','Keuangan','SDM','Kerjasama')),
  status VARCHAR(10) NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','nonaktif')),
  wajib_ganti_password BOOLEAN NOT NULL DEFAULT FALSE,
  remember_token VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS surat_masuk (
  id SERIAL PRIMARY KEY,
  nomor_surat VARCHAR(100) NOT NULL UNIQUE,
  tanggal_surat DATE NOT NULL,
  tanggal_diterima DATE NOT NULL,
  pengirim VARCHAR(150) NOT NULL,
  perihal VARCHAR(255) NOT NULL,
  keterangan TEXT,
  berkas_lampiran VARCHAR(255),
  dicatat_oleh INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS surat_keluar (
  id SERIAL PRIMARY KEY,
  nomor_surat VARCHAR(100) NOT NULL UNIQUE,
  tanggal_surat DATE NOT NULL,
  tujuan VARCHAR(150) NOT NULL,
  perihal VARCHAR(255) NOT NULL,
  keterangan TEXT,
  berkas_lampiran VARCHAR(255),
  dicatat_oleh INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS disposisi (
  id SERIAL PRIMARY KEY,
  surat_masuk_id INT NOT NULL REFERENCES surat_masuk(id) ON DELETE RESTRICT,
  dari_user_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  kepala_divisi_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  tanggal_disposisi TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_baca VARCHAR(20) NOT NULL DEFAULT 'belum_dibaca' CHECK (status_baca IN ('belum_dibaca','sudah_dibaca')),
  dibaca_pada TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(surat_masuk_id, kepala_divisi_id)
);

CREATE TABLE IF NOT EXISTS surat_keluar_divisi (
  surat_keluar_id INT NOT NULL REFERENCES surat_keluar(id) ON DELETE CASCADE,
  divisi VARCHAR(30) NOT NULL CHECK (divisi IN ('IT dan Teknologi','Marketing','Keuangan','SDM','Kerjasama')),
  PRIMARY KEY (surat_keluar_id, divisi)
);

CREATE OR REPLACE VIEW v_arsip_surat AS
  SELECT 'masuk' AS jenis, id, nomor_surat, tanggal_surat,
         pengirim AS pihak, perihal, berkas_lampiran, dicatat_oleh, created_at
    FROM surat_masuk
  UNION ALL
  SELECT 'keluar' AS jenis, id, nomor_surat, tanggal_surat,
         tujuan AS pihak, perihal, berkas_lampiran, dicatat_oleh, created_at
    FROM surat_keluar;

-- =====================================================================
-- Sistem Pengelolaan Arsip Surat - PT. NS Prime Indonesia
-- Skema MySQL sesuai PRD v1.0 bagian 12. Butuh MySQL 8 / MariaDB 10.4+
-- Bisa diimpor lewat phpMyAdmin, atau jalankan: npm run db:init
-- =====================================================================
CREATE DATABASE IF NOT EXISTS arsip_surat
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE arsip_surat;

-- users: petugas & kepala divisi (tidak dihapus permanen, hanya dinonaktifkan)
CREATE TABLE IF NOT EXISTS users (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama                 VARCHAR(100) NOT NULL,
  email                VARCHAR(150) NOT NULL,
  password             VARCHAR(255) NOT NULL,
  peran                ENUM('petugas','kepala_divisi') NOT NULL,
  divisi               ENUM('IT dan Teknologi','Marketing','Keuangan','SDM','Kerjasama') NULL,
  status               ENUM('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  wajib_ganti_password TINYINT(1) NOT NULL DEFAULT 0,
  remember_token       VARCHAR(100) NULL,
  created_at           TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_peran_status (peran, status),
  CONSTRAINT chk_users_divisi CHECK (
    (peran = 'kepala_divisi' AND divisi IS NOT NULL) OR (peran = 'petugas' AND divisi IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- surat_masuk
CREATE TABLE IF NOT EXISTS surat_masuk (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nomor_surat      VARCHAR(100) NOT NULL,
  tanggal_surat    DATE NOT NULL,
  tanggal_diterima DATE NOT NULL,
  pengirim         VARCHAR(150) NOT NULL,
  perihal          VARCHAR(255) NOT NULL,
  keterangan       TEXT NULL,
  berkas_lampiran  VARCHAR(255) NULL,
  dicatat_oleh     INT UNSIGNED NOT NULL,
  created_at       TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_surat_masuk_nomor (nomor_surat),
  KEY idx_surat_masuk_tgl_diterima (tanggal_diterima),
  KEY idx_surat_masuk_tgl_surat (tanggal_surat),
  KEY idx_surat_masuk_dicatat (dicatat_oleh),
  CONSTRAINT fk_surat_masuk_user FOREIGN KEY (dicatat_oleh)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- surat_keluar (tanpa tanggal_diterima)
CREATE TABLE IF NOT EXISTS surat_keluar (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nomor_surat     VARCHAR(100) NOT NULL,
  tanggal_surat   DATE NOT NULL,
  tujuan          VARCHAR(150) NOT NULL,
  perihal         VARCHAR(255) NOT NULL,
  keterangan      TEXT NULL,
  berkas_lampiran VARCHAR(255) NULL,
  dicatat_oleh    INT UNSIGNED NOT NULL,
  created_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_surat_keluar_nomor (nomor_surat),
  KEY idx_surat_keluar_tgl_surat (tanggal_surat),
  KEY idx_surat_keluar_dicatat (dicatat_oleh),
  CONSTRAINT fk_surat_keluar_user FOREIGN KEY (dicatat_oleh)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- disposisi: penerusan surat masuk dari petugas ke kepala divisi
CREATE TABLE IF NOT EXISTS disposisi (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  surat_masuk_id    INT UNSIGNED NOT NULL,
  dari_user_id      INT UNSIGNED NOT NULL,
  kepala_divisi_id  INT UNSIGNED NOT NULL,
  tanggal_disposisi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status_baca       ENUM('belum_dibaca','sudah_dibaca') NOT NULL DEFAULT 'belum_dibaca',
  dibaca_pada       DATETIME NULL,
  created_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_disposisi_surat_kadiv (surat_masuk_id, kepala_divisi_id),
  KEY idx_disposisi_kadiv_status (kepala_divisi_id, status_baca),
  KEY idx_disposisi_dari (dari_user_id),
  CONSTRAINT fk_disposisi_surat FOREIGN KEY (surat_masuk_id)
    REFERENCES surat_masuk (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_disposisi_dari FOREIGN KEY (dari_user_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_disposisi_kadiv FOREIGN KEY (kepala_divisi_id)
    REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- surat_keluar_divisi: divisi terkait pada surat keluar (0, 1, atau banyak divisi per surat)
CREATE TABLE IF NOT EXISTS surat_keluar_divisi (
  surat_keluar_id INT UNSIGNED NOT NULL,
  divisi          ENUM('IT dan Teknologi','Marketing','Keuangan','SDM','Kerjasama') NOT NULL,
  PRIMARY KEY (surat_keluar_id, divisi),
  KEY idx_skd_divisi (divisi),
  CONSTRAINT fk_skd_surat FOREIGN KEY (surat_keluar_id)
    REFERENCES surat_keluar (id) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Arsip Surat = tampilan gabungan (UNION), bukan tabel tersendiri
CREATE OR REPLACE VIEW v_arsip_surat AS
  SELECT 'masuk' AS jenis, id, nomor_surat, tanggal_surat,
         pengirim AS pihak, perihal, berkas_lampiran, dicatat_oleh, created_at
    FROM surat_masuk
  UNION ALL
  SELECT 'keluar' AS jenis, id, nomor_surat, tanggal_surat,
         tujuan AS pihak, perihal, berkas_lampiran, dicatat_oleh, created_at
    FROM surat_keluar;

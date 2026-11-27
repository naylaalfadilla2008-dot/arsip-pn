-- Migrasi 02: divisi terkait pada surat keluar (satu surat boleh punya 0, 1, atau banyak divisi).
-- Aman dijalankan berulang. Jalankan dengan: npm run db:migrate
-- (atau impor file ini lewat phpMyAdmin setelah memilih database arsip_surat)
CREATE TABLE IF NOT EXISTS surat_keluar_divisi (
  surat_keluar_id INT UNSIGNED NOT NULL,
  divisi          ENUM('IT dan Teknologi','Marketing','Keuangan','SDM','Kerjasama') NOT NULL,
  PRIMARY KEY (surat_keluar_id, divisi),
  KEY idx_skd_divisi (divisi),
  CONSTRAINT fk_skd_surat FOREIGN KEY (surat_keluar_id)
    REFERENCES surat_keluar (id) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

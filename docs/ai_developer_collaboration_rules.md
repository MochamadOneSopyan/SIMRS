# AI & Developer Collaboration Rules (`agents.md`)

Panduan ini mengatur standar penulisan kode bagi anggota tim maupun asisten AI selama pengembangan proyek Basis Data II.

## 1. Database Source of Truth
* Skema pada `db_rumah_sakit.sql` adalah acuan utama. Jangan mengubah nama tabel, nama kolom, tipe `ENUM`, ataupun definisi *Trigger* dan *View* tanpa memperbarui `ERD-and-API.md`.
* Pertahankan fitur asli database:
  * View `v_laporan_kunjungan`
  * Trigger `trg_kurangi_stok` (`BEFORE INSERT ON detail_resep`)
  * Trigger `trg_kembalikan_stok` (`AFTER DELETE ON detail_resep`)

## 2. Konvensi Penamaan (*Naming Conventions*)
* **Database (SQL):** `snake_case` (contoh: `id_kunjungan`, `nama_pasien`, `tgl_bayar`).
* **Backend API Response:** Kembalikan kunci JSON sesuai nama kolom SQL (`snake_case`) agar pemetaan data di frontend transparan dan mudah dilacak saat presentasi.
* **Frontend React Components:** `PascalCase` untuk nama file komponen (`ApotekPage.jsx`, `MaterialCard.jsx`) dan `camelCase` untuk fungsi serta state (`fetchLaporan`, `selectedObat`).

## 3. Standar Penanganan Error Database
Backend wajib menerjemahkan kode error MySQL menjadi respons HTTP yang informatif:
* **`error.sqlState === '45000'`:** Error kustom dari trigger stok obat → Kembalikan HTTP `400 Bad Request` dengan `{ message: error.sqlMessage }`.
* **`error.code === 'ER_DUP_ENTRY'`:** Duplikasi `nik`, `no_rm`, `no_str`, atau `username` → Kembalikan HTTP `409 Conflict` dengan pesan `"Data sudah terdaftar (duplikat)."`
* **`error.code === 'ER_ROW_IS_REFERENCED_2'`:** Gagal menghapus master data karena masih dipakai sebagai Foreign Key → Kembalikan HTTP `409 Conflict` dengan pesan `"Data tidak dapat dihapus karena masih memiliki riwayat transaksi terkait."`

## 4. Batasan Desain UI
* Seluruh komponen baru wajib mematuhi token warna pada `design-system.md` (*Midnight Black* `#090B10`, *Electric Blue* `#1D9BF0`, *Orange* `#FF6B00`).
* Hindari penggunaan komponen tabel mentah tanpa pencarian/filter atau tombol tanpa status *loading* dan *disabled*.
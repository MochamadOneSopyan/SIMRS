# MedCore, Sistem Informasi Rumah Sakit

Aplikasi web untuk operasional rumah sakit: pendaftaran pasien, kunjungan poli, rekam medis, rawat inap, apotek, dan kasir. Semuanya memakai satu basis data MariaDB, dan stok obat dijaga langsung oleh trigger di database.

Dibuat sebagai proyek mata kuliah Basis Data II.

![Halaman login MedCore dengan garis EKG](docs/screenshots/login.webp)

**Isi:** [Fitur](#fitur) · [Teknologi](#teknologi) · [Menjalankan di komputer sendiri](#menjalankan-di-komputer-sendiri) · [Akun demo](#akun-demo) · [Basis data](#basis-data) · [API](#api) · [Struktur folder](#struktur-folder) · [Kendala umum](#kendala-umum) · [Keterbatasan](#keterbatasan)

## Fitur

### Dashboard

Kunjungan per hari digambar sebagai denyut EKG. Tinggi puncak menunjukkan jumlah kunjungan, dan titik oranye menandai hari yang ada pasien IGD. Di bawahnya ada ringkasan pasien, pendapatan, stok kritis, beban tiap poli, dan laporan dari view `v_laporan_kunjungan`.

![Dashboard dengan grafik denyut kunjungan](docs/screenshots/dashboard.webp)

### Pasien

Cari pasien berdasarkan nama, nomor rekam medis, atau NIK. Nomor RM dan NIK yang sudah terdaftar akan ditolak, dan pasien yang punya riwayat kunjungan tidak bisa dihapus.

![Daftar pasien](docs/screenshots/pasien.webp)

### Pendaftaran poli

Pilih pasien dan dokter, lalu poli terisi mengikuti dokternya. Jadwal praktik dokter muncul di bawah pilihan.

![Pendaftaran kunjungan poli](docs/screenshots/pendaftaran-poli.webp)

### Rekam medis

Satu kunjungan punya satu rekam medis berisi diagnosa, tindakan, dan catatan. Menyimpan rekam medis otomatis mengubah status kunjungan menjadi Selesai.

![Detail rekam medis](docs/screenshots/rekam-medis.webp)

### Rawat inap

Denah tempat tidur menunjukkan kamar yang masih kosong. Kamar penuh tidak bisa dipilih, dan checkout mengosongkan tempat tidurnya lagi.

![Denah kamar rawat inap](docs/screenshots/rawat-inap.webp)

### Apotek

Menambah obat ke resep mengurangi stok, dan membatalkannya mengembalikan stok. Keduanya dikerjakan trigger database. Jika jumlahnya melebihi stok, database menolak dengan pesan "Stok obat tidak mencukupi!".

![Rak obat dan resep](docs/screenshots/apotek.webp)

### Kasir

Pratinjau struk ikut berubah saat formulir diisi. Metode yang tersedia: Tunai, Transfer, Debit, BPJS, dan Asuransi. Kunjungan yang sudah pernah dibayar diberi peringatan.

![Kasir dengan pratinjau struk](docs/screenshots/kasir.webp)

### Tampilan HP

![Login, dashboard, rawat inap, dan apotek di layar HP](docs/screenshots/hp.webp)

### Menu untuk tiap peran

| Modul | Admin | Dokter | Apoteker | Kasir |
| :--- | :---: | :---: | :---: | :---: |
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| Pasien | ✓ | | | ✓ |
| Pendaftaran poli | ✓ | ✓ | | |
| Rekam medis | ✓ | ✓ | | |
| Rawat inap | ✓ | ✓ | | |
| Apotek | ✓ | ✓ | ✓ | |
| Kasir | ✓ | | | ✓ |

## Teknologi

| Bagian | Yang dipakai |
| :--- | :--- |
| Frontend | React 19, Vite 8, Tailwind CSS 4, Framer Motion, GSAP, Lenis, Axios |
| Backend | Node.js, Express 5, mysql2, JSON Web Token, Helmet |
| Basis data | MariaDB 10.4 atau lebih baru |

## Menjalankan di komputer sendiri

### Yang perlu disiapkan

- Node.js 20.19 ke atas, atau 22.12 ke atas
- MariaDB 10.4 ke atas. XAMPP sudah menyertakannya.
- Git

### 1. Ambil kodenya

```bash
git clone https://github.com/MochamadOneSopyan/SIMRS.git
cd SIMRS
```

### 2. Siapkan basis data

Lewat phpMyAdmin: buat database bernama `db_rumah_sakit`, buka tab **Import**, lalu pilih `db_rumah_sakit.sql`.

Lewat terminal:

```bash
mysql -u root -p -e "CREATE DATABASE db_rumah_sakit"
mysql -u root -p db_rumah_sakit < db_rumah_sakit.sql
```

### 3. Jalankan backend

Isi `backend/.env` sesuai komputer kamu:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=db_rumah_sakit
JWT_SECRET=ganti_dengan_teks_acak_yang_panjang
```

Untuk membuat `JWT_SECRET` acak:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Jangan commit isi `.env` yang baru, supaya secret kamu tidak ikut terpublikasi.

Lalu jalankan:

```bash
cd backend
npm install
npm run dev
```

Backend siap jika muncul `MedCore API berjalan di http://localhost:5000`.

### 4. Jalankan frontend

Buka terminal kedua:

```bash
cd frontend
npm install
npm run dev
```

Buka <http://localhost:5173> di browser.

## Akun demo

Akun ini berasal dari data contoh di `db_rumah_sakit.sql`. Pakai hanya untuk mencoba di komputer sendiri.

| Peran | Username | Password |
| :--- | :--- | :--- |
| Admin | `admin` | `admin123` |
| Dokter | `dr_andi` | `dokter123` |
| Apoteker | `apt1` | `apoteker123` |
| Kasir | `kasir1` | `kasir123` |

## Basis data

Ada 13 tabel, 1 view, dan 2 trigger.

```mermaid
erDiagram
    pasien ||--o{ kunjungan : melakukan
    poliklinik ||--o{ dokter : memiliki
    poliklinik ||--o{ kunjungan : melayani
    dokter ||--o{ jadwal_dokter : punya
    dokter ||--o{ kunjungan : menangani
    kunjungan ||--o| rekam_medis : menghasilkan
    kunjungan ||--o{ rawat_inap : dirujuk
    ruangan ||--o{ rawat_inap : ditempati
    kunjungan ||--o{ resep : mendapat
    resep ||--o{ detail_resep : berisi
    obat ||--o{ detail_resep : dipakai
    kunjungan ||--o{ pembayaran : ditagih
    users |o--o{ pembayaran : mencatat
```

| Objek | Jenis | Tugas |
| :--- | :--- | :--- |
| `v_laporan_kunjungan` | View | Menggabungkan kunjungan, pasien, dokter, poliklinik, dan rekam medis |
| `trg_kurangi_stok` | Trigger, `BEFORE INSERT` pada `detail_resep` | Mengurangi stok, atau menolak dengan `SQLSTATE 45000` jika stok kurang |
| `trg_kembalikan_stok` | Trigger, `AFTER DELETE` pada `detail_resep` | Mengembalikan stok saat item resep dibatalkan |

## API

Alamat dasarnya `http://localhost:5000/api`.

| Metode | Endpoint | Kegunaan |
| :--- | :--- | :--- |
| POST | `/auth/login` | Masuk dan mendapat token yang berlaku 8 jam |
| GET | `/auth/me` | Isi token pengguna yang sedang masuk |
| GET | `/dashboard/stats` | Angka ringkasan dan jumlah kunjungan per poli |
| GET | `/pasien?q=` | Daftar pasien, bisa dicari |
| POST | `/pasien` | Tambah pasien |
| DELETE | `/pasien/:id` | Hapus pasien |
| GET | `/dokter` | Dokter beserta poli dan jadwalnya |
| GET | `/dokter/poliklinik` | Daftar poliklinik |
| GET | `/kunjungan/laporan` | Isi view `v_laporan_kunjungan` |
| POST | `/kunjungan` | Daftarkan kunjungan |
| PATCH | `/kunjungan/:id/status` | Ubah status kunjungan |
| GET | `/rekam-medis` | Daftar rekam medis |
| POST | `/rekam-medis` | Simpan rekam medis dan selesaikan kunjungan |
| GET | `/rawat-inap` | Riwayat rawat inap |
| GET | `/rawat-inap/ruangan` | Kamar dan sisa tempat tidur |
| POST | `/rawat-inap` | Masukkan pasien ke kamar |
| PATCH | `/rawat-inap/:id/checkout` | Keluarkan pasien dari kamar |
| GET | `/farmasi/obat` | Daftar obat dan stok |
| GET | `/farmasi/resep` | Daftar resep |
| POST | `/farmasi/resep` | Buat resep untuk satu kunjungan |
| GET | `/farmasi/resep/:id_resep/detail` | Isi satu resep |
| POST | `/farmasi/resep/detail` | Tambah obat ke resep |
| DELETE | `/farmasi/resep/detail/:id_detail` | Batalkan obat dari resep |
| GET | `/pembayaran` | Riwayat pembayaran |
| POST | `/pembayaran` | Catat pembayaran lunas |

## Struktur folder

```text
SIMRS/
├── backend/
│   ├── config/db.js          Koneksi ke MariaDB
│   ├── middleware/           Pemeriksaan token dan peran
│   ├── routes/               Satu berkas untuk tiap modul API
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/       Tabel, formulir, garis EKG, grafik denyut
│       ├── lib/              Format tanggal dan rupiah, pengambilan data
│       ├── pages/            Satu berkas untuk tiap halaman
│       ├── services/api.js   Alamat API
│       └── App.jsx           Menu dan hak akses tampilan
├── docs/                     Dokumen perancangan dan screenshot
└── db_rumah_sakit.sql        Skema, trigger, view, dan data contoh
```

Perintah di folder `frontend`: `npm run dev` untuk pengembangan, `npm run build` untuk versi produksi, dan `npm run lint` untuk memeriksa kode.

## Kendala umum

| Gejala | Yang perlu diperiksa |
| :--- | :--- |
| "Data tidak bisa dimuat" atau "Server tidak merespons" | Pastikan backend berjalan di port 5000. |
| Error CORS di browser | Buka lewat `http://localhost:5173`, karena backend hanya mengizinkan alamat itu. |
| `ECONNREFUSED` di terminal backend | Nyalakan MariaDB, lalu cocokkan isi `backend/.env`. |
| Impor SQL gagal di `DEFAULT curdate()` | Gunakan MariaDB. MySQL 8 tidak menerima penulisan itu. |
| Port 5000 sudah terpakai | Ganti `PORT` di `backend/.env` dan alamat di `frontend/src/services/api.js`. |

## Keterbatasan

Proyek ini dibuat untuk belajar dan belum siap dipakai dengan data pasien sungguhan.

- Hak akses baru dibatasi di menu frontend. Selain `/auth/me`, endpoint API belum memeriksa token maupun peran.
- Password disimpan sebagai SHA-256 tanpa salt. Untuk pemakaian nyata, ganti dengan bcrypt atau Argon2.
- Total pembayaran diisi manual, belum dihitung dari resep dan kamar.
- Pembuatan resep, perubahan status kunjungan, dan pengelolaan data master belum punya halaman sendiri.

Dokumen perancangan lengkap ada di folder [`docs`](docs).

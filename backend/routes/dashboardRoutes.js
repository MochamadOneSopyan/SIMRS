const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/stats', async (req, res) => {
  try {
    const [[{ total_pasien }]] = await db.query('SELECT COUNT(*) AS total_pasien FROM pasien');
    const [[{ total_kunjungan }]] = await db.query('SELECT COUNT(*) AS total_kunjungan FROM kunjungan');
    const [[{ stok_kritis }]] = await db.query('SELECT COUNT(*) AS stok_kritis FROM obat WHERE stok < 20');
    const [[{ total_pendapatan }]] = await db.query(
      "SELECT COALESCE(SUM(total_biaya), 0) AS total_pendapatan FROM pembayaran WHERE status = 'Lunas'"
    );
    const [poli_stats] = await db.query(`
      SELECT pl.nama_poli, COUNT(k.id_kunjungan) AS jumlah
      FROM poliklinik pl
      LEFT JOIN kunjungan k ON pl.id_poli = k.id_poli
      GROUP BY pl.id_poli, pl.nama_poli
    `);

    res.json({ total_pasien, total_kunjungan, stok_kritis, total_pendapatan, poli_stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
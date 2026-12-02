const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT rm.*, p.no_rm, p.nama_pasien, d.nama_dokter, k.tgl_kunjungan
    FROM rekam_medis rm
    JOIN kunjungan k ON rm.id_kunjungan = k.id_kunjungan
    JOIN pasien p ON k.id_pasien = p.id_pasien
    JOIN dokter d ON k.id_dokter = d.id_dokter
    ORDER BY rm.id_rekam DESC
  `);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { id_kunjungan, diagnosa, tindakan, catatan } = req.body;
  try {
    await db.query(
      'INSERT INTO rekam_medis (id_kunjungan, diagnosa, tindakan, catatan) VALUES (?, ?, ?, ?)',
      [id_kunjungan, diagnosa, tindakan, catatan]
    );
    await db.query("UPDATE kunjungan SET status = 'Selesai' WHERE id_kunjungan = ?", [id_kunjungan]);
    res.status(201).json({ message: 'Rekam medis tersimpan & status kunjungan Selesai' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Kunjungan ini sudah memiliki rekam medis!' });
    }
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
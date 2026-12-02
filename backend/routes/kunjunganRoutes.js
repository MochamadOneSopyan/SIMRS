const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/laporan', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM v_laporan_kunjungan ORDER BY tgl_kunjungan DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { id_pasien, id_dokter, id_poli, jenis_kunjungan, keluhan } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO kunjungan (id_pasien, id_dokter, id_poli, jenis_kunjungan, keluhan) VALUES (?, ?, ?, ?, ?)',
      [id_pasien, id_dokter, id_poli, jenis_kunjungan, keluhan]
    );
    res.status(201).json({ id_kunjungan: result.insertId, message: 'Tiket kunjungan berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE kunjungan SET status = ? WHERE id_kunjungan = ?', [status, req.params.id]);
    res.json({ message: `Status kunjungan diperbarui menjadi ${status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
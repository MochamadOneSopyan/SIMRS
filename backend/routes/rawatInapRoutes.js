const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/ruangan', async (req, res) => {
  const [rows] = await db.query(`
    SELECT r.*,
      (r.kapasitas - COUNT(ri.id_rawat_inap)) AS sisa_bed
    FROM ruangan r
    LEFT JOIN rawat_inap ri ON r.id_ruangan = ri.id_ruangan AND ri.tgl_keluar IS NULL
    GROUP BY r.id_ruangan
  `);
  res.json(rows);
});

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT ri.*, p.no_rm, p.nama_pasien, r.nama_ruangan, r.kelas, r.tarif_per_hari
    FROM rawat_inap ri
    JOIN kunjungan k ON ri.id_kunjungan = k.id_kunjungan
    JOIN pasien p ON k.id_pasien = p.id_pasien
    JOIN ruangan r ON ri.id_ruangan = r.id_ruangan
    ORDER BY ri.id_rawat_inap DESC
  `);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { id_kunjungan, id_ruangan, tgl_masuk } = req.body;
  try {
    await db.query(
      'INSERT INTO rawat_inap (id_kunjungan, id_ruangan, tgl_masuk) VALUES (?, ?, ?)',
      [id_kunjungan, id_ruangan, tgl_masuk]
    );
    res.status(201).json({ message: 'Pasien berhasil masuk kamar rawat inap' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/checkout', async (req, res) => {
  const { tgl_keluar } = req.body;
  try {
    await db.query('UPDATE rawat_inap SET tgl_keluar = ? WHERE id_rawat_inap = ?', [tgl_keluar, req.params.id]);
    res.json({ message: 'Pasien berhasil checkout dari ruangan' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
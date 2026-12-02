const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/poliklinik', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM poliklinik');
  res.json(rows);
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, p.nama_poli, p.lokasi,
             GROUP_CONCAT(CONCAT(j.hari, ' (', TIME_FORMAT(j.jam_mulai, '%H:%i'), '-', TIME_FORMAT(j.jam_selesai, '%H:%i'), ')') SEPARATOR ', ') AS jadwal
      FROM dokter d
      JOIN poliklinik p ON d.id_poli = p.id_poli
      LEFT JOIN jadwal_dokter j ON d.id_dokter = j.id_dokter
      GROUP BY d.id_dokter
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
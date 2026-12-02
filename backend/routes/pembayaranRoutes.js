const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT pb.*, p.no_rm, p.nama_pasien, u.nama_lengkap AS kasir
    FROM pembayaran pb
    JOIN kunjungan k ON pb.id_kunjungan = k.id_kunjungan
    JOIN pasien p ON k.id_pasien = p.id_pasien
    LEFT JOIN users u ON pb.id_user = u.id_user
    ORDER BY pb.id_pembayaran DESC
  `);
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { id_kunjungan, id_user, total_biaya, metode } = req.body;
  try {
    await db.query(
      `INSERT INTO pembayaran (id_kunjungan, id_user, total_biaya, metode, status, tgl_bayar)
       VALUES (?, ?, ?, ?, 'Lunas', NOW())`,
      [id_kunjungan, id_user, total_biaya, metode]
    );
    res.status(201).json({ message: 'Pembayaran berhasil dicatat & Lunas' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
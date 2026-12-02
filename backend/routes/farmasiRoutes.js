const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/obat', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM obat ORDER BY nama_obat ASC');
  res.json(rows);
});

router.get('/resep', async (req, res) => {
  const [rows] = await db.query(`
    SELECT r.id_resep, r.id_kunjungan, r.tgl_resep, p.no_rm, p.nama_pasien, d.nama_dokter
    FROM resep r
    JOIN kunjungan k ON r.id_kunjungan = k.id_kunjungan
    JOIN pasien p ON k.id_pasien = p.id_pasien
    JOIN dokter d ON k.id_dokter = d.id_dokter
    ORDER BY r.id_resep DESC
  `);
  res.json(rows);
});

router.get('/resep/:id_resep/detail', async (req, res) => {
  const [rows] = await db.query(`
    SELECT dr.*, o.nama_obat, o.satuan, o.harga
    FROM detail_resep dr
    JOIN obat o ON dr.id_obat = o.id_obat
    WHERE dr.id_resep = ?
  `, [req.params.id_resep]);
  res.json(rows);
});

router.post('/resep', async (req, res) => {
  const { id_kunjungan } = req.body;
  try {
    const [result] = await db.query('INSERT INTO resep (id_kunjungan) VALUES (?)', [id_kunjungan]);
    res.status(201).json({ id_resep: result.insertId, message: 'Header resep berhasil dibuat' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Trigger trg_kurangi_stok otomatis dieksekusi oleh MySQL
router.post('/resep/detail', async (req, res) => {
  const { id_resep, id_obat, jumlah, aturan_pakai } = req.body;
  try {
    await db.query(
      'INSERT INTO detail_resep (id_resep, id_obat, jumlah, aturan_pakai) VALUES (?, ?, ?, ?)',
      [id_resep, id_obat, jumlah, aturan_pakai]
    );
    res.status(201).json({ message: 'Obat ditambahkan & stok otomatis berkurang via Trigger!' });
  } catch (err) {
    if (err.sqlState === '45000') {
      return res.status(400).json({ message: err.sqlMessage }); // 'Stok obat tidak mencukupi!'
    }
    res.status(500).json({ message: err.message });
  }
});

// Trigger trg_kembalikan_stok otomatis dieksekusi oleh MySQL
router.delete('/resep/detail/:id_detail', async (req, res) => {
  try {
    await db.query('DELETE FROM detail_resep WHERE id_detail = ?', [req.params.id_detail]);
    res.json({ message: 'Item resep dihapus & stok otomatis dikembalikan via Trigger!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
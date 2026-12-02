const express = require('express');
const db = require('../config/db');
const router = express.Router();

router.get('/', async (req, res) => {
  const { q = '' } = req.query;
  try {
    const [rows] = await db.query(
      `SELECT * FROM pasien WHERE no_rm LIKE ? OR nik LIKE ? OR nama_pasien LIKE ? ORDER BY id_pasien DESC`,
      [`%${q}%`, `%${q}%`, `%${q}%`]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { no_rm, nik, nama_pasien, tgl_lahir, jenis_kelamin, gol_darah, alamat, no_hp } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO pasien (no_rm, nik, nama_pasien, tgl_lahir, jenis_kelamin, gol_darah, alamat, no_hp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [no_rm, nik, nama_pasien, tgl_lahir, jenis_kelamin, gol_darah || '-', alamat, no_hp]
    );
    res.status(201).json({ id_pasien: result.insertId, message: 'Pasien berhasil didaftarkan' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'No. RM atau NIK sudah terdaftar di sistem!' });
    }
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM pasien WHERE id_pasien = ?', [req.params.id]);
    res.json({ message: 'Data pasien berhasil dihapus' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({ message: 'Gagal hapus: Pasien memiliki riwayat kunjungan aktif (Foreign Key Constraint)!' });
    }
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
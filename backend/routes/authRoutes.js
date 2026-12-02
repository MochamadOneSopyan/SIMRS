const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

  try {
    const [rows] = await db.query(
      'SELECT id_user, username, nama_lengkap, role FROM users WHERE username = ? AND password = ?',
      [username, hashedPassword]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah!' });
    }
    const user = rows[0];
    const token = jwt.sign(
      { id_user: user.id_user, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.json({ message: 'Login berhasil', token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
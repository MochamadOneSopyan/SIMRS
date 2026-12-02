const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/pasien', require('./routes/pasienRoutes'));
app.use('/api/dokter', require('./routes/dokterRoutes'));
app.use('/api/kunjungan', require('./routes/kunjunganRoutes'));
app.use('/api/rekam-medis', require('./routes/rekamMedisRoutes'));
app.use('/api/rawat-inap', require('./routes/rawatInapRoutes'));
app.use('/api/farmasi', require('./routes/farmasiRoutes'));
app.use('/api/pembayaran', require('./routes/pembayaranRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 MedCore API berjalan di http://localhost:${PORT}`));
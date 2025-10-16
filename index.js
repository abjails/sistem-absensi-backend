const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Memanggil koneksi database agar pesan koneksi muncul
const db = require('./config/db');

// --- Definisikan Semua Rute di Bagian Atas ---
const authRoutes = require('./routes/authRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const studentRoutes = require('./routes/studentRoutes');
const reportRoutes = require('./routes/reportRoutes');
const classRoutes = require('./routes/classRoutes');
const officerRoutes = require('./routes/officerRoutes'); 

// Inisialisasi aplikasi express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Gunakan Semua Rute ---
app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/officers', officerRoutes); 

// Route Sederhana untuk Tes (hanya perlu satu)
app.get('/', (req, res) => {
    res.json({ message: "Selamat datang di API Sistem Absensi." });
});

// Menjalankan Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server berjalan di port http://localhost:${PORT}`);
});
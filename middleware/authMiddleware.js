// File: middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

exports.protect = (req, res, next) => {
    let token;

    // Cek apakah header 'authorization' ada dan dimulai dengan 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Ambil token dari header (setelah kata 'Bearer ')
            token = req.headers.authorization.split(' ')[1];

            // Verifikasi token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Simpan data user dari token ke object request
            req.user = decoded;
            next(); // Lanjutkan ke controller selanjutnya
        } catch (error) {
            res.status(401).json({ message: 'Token tidak valid, akses ditolak' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Tidak ada token, akses ditolak' });
    }
};
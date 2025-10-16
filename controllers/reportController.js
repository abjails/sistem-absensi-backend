// File: controllers/reportController.js
const db = require('../config/db');

// 1. Mendapatkan laporan harian (ringkasan per status)
exports.getDailyReport = async (req, res) => {
    // Mengambil tanggal dari query URL, contoh: /api/reports/daily?date=2025-10-14
    // Jika tidak ada, gunakan tanggal hari ini.
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    try {
        const [summary] = await db.query(`
            SELECT
                status_in AS status,
                COUNT(*) AS total
            FROM attendances
            WHERE attendance_date = ?
            GROUP BY status_in
        `, [date]);

        res.status(200).json(summary);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// 2. Mendapatkan laporan detail bulanan
exports.getDetailedMonthlyReport = async (req, res) => {
    // Contoh: /api/reports/monthly?year=2025&month=10
    const { year, month } = req.query;

    if (!year || !month) {
        return res.status(400).json({ message: 'Parameter tahun (year) dan bulan (month) wajib diisi' });
    }

    try {
        const [details] = await db.query(`
            SELECT
                a.id,
                a.attendance_date,
                a.scan_in_time,
                a.status_in,
                s.full_name AS student_name,
                c.class_name
            FROM attendances a
            JOIN students s ON a.student_id = s.id
            JOIN classes c ON s.class_id = c.id
            WHERE YEAR(a.attendance_date) = ? AND MONTH(a.attendance_date) = ?
            ORDER BY a.attendance_date DESC, s.full_name ASC
        `, [year, month]);

        res.status(200).json(details);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};
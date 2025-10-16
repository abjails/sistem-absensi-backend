// backend/controllers/attendanceController.js
const db = require('../config/db');

exports.recordAttendance = async (req, res) => {
    const { student_id } = req.body;
    if (!student_id) {
        return res.status(400).json({ message: 'Student ID tidak ditemukan.' });
    }
    try {
        const [students] = await db.query('SELECT * FROM students WHERE id = ?', [student_id]);
        if (students.length === 0) {
            return res.status(404).json({ message: 'Siswa tidak ditemukan.' });
        }
        const student = students[0];
        const today = new Date().toISOString().slice(0, 10);
        const [existingAttendance] = await db.query(
            'SELECT * FROM attendances WHERE student_id = ? AND attendance_date = ?',
            [student_id, today]
        );
        if (existingAttendance.length > 0) {
            return res.status(409).json({ message: `${student.full_name} sudah melakukan absensi hari ini.` });
        }
        const scanTime = new Date();
        const cutOffTime = new Date(scanTime);
        cutOffTime.setHours(7, 15, 0, 0);
        const status = scanTime <= cutOffTime ? 'tepat_waktu' : 'terlambat';
        await db.query(
            'INSERT INTO attendances (student_id, attendance_date, scan_in_time, status_in) VALUES (?, ?, ?, ?)',
            [student_id, today, scanTime, status]
        );
        res.status(201).json({ 
            message: `Absensi berhasil: ${student.full_name} (${status.replace('_', ' ')})` 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};
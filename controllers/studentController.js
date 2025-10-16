// File: controllers/studentController.js
const db = require('../config/db');

// 1. CREATE: Menambah siswa baru
exports.createStudent = async (req, res) => {
    const { nis, full_name, class_id } = req.body;
    if (!nis || !full_name || !class_id) {
        return res.status(400).json({ message: 'NIS, nama lengkap, dan ID kelas tidak boleh kosong' });
    }
    try {
        const [result] = await db.query(
            'INSERT INTO students (nis, full_name, class_id, status) VALUES (?, ?, ?, "aktif")',
            [nis, full_name, class_id]
        );
        res.status(201).json({ message: 'Siswa berhasil ditambahkan', studentId: result.insertId });
    } catch (error) {
        // Error code 'ER_DUP_ENTRY' berarti ada data duplikat
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'NIS sudah terdaftar.' });
        }
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// 2. READ: Mendapatkan semua siswa
exports.getAllStudents = async (req, res) => {
    try {
        const [students] = await db.query(`
            SELECT s.id, s.nis, s.full_name, s.status, c.class_name
            FROM students s
            JOIN classes c ON s.class_id = c.id
            ORDER BY s.full_name ASC
        `);
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// 3. UPDATE: Mengubah data siswa
exports.updateStudent = async (req, res) => {
    const { id } = req.params;
    const { nis, full_name, class_id, status } = req.body;
    try {
        await db.query(
            'UPDATE students SET nis = ?, full_name = ?, class_id = ?, status = ? WHERE id = ?',
            [nis, full_name, class_id, status, id]
        );
        res.status(200).json({ message: 'Data siswa berhasil diperbarui' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'NIS sudah terdaftar untuk siswa lain.' });
        }
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// 4. DELETE: Menghapus siswa
exports.deleteStudent = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM students WHERE id = ?', [id]);
        res.status(200).json({ message: 'Siswa berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};
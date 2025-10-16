// backend/controllers/classController.js
const db = require('../config/db');

// Mendapatkan semua data kelas
exports.getAllClasses = async (req, res) => {
    try {
        // Kita akan mengambil semua kolom, termasuk school_year jika ada
        const [classes] = await db.query('SELECT * FROM classes ORDER BY class_name ASC');
        res.status(200).json(classes);
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// Menambah kelas baru
exports.createClass = async (req, res) => {
    // Kode ini akan bekerja meskipun ada kolom school_year, karena kita hanya mengisi class_name
    const { class_name, school_year } = req.body;
    if (!class_name) {
        return res.status(400).json({ message: 'Nama kelas tidak boleh kosong' });
    }
    try {
        // Query disesuaikan untuk bisa menangani kolom school_year Anda
        await db.query('INSERT INTO classes (class_name, school_year) VALUES (?, ?)', [class_name, school_year || null]);
        res.status(201).json({ message: 'Kelas berhasil ditambahkan' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal menambah kelas' });
    }
};

// Mengubah data kelas
exports.updateClass = async (req, res) => {
    const { id } = req.params;
    const { class_name, school_year } = req.body;
    if (!class_name) {
        return res.status(400).json({ message: 'Nama kelas tidak boleh kosong' });
    }
    try {
        const [result] = await db.query('UPDATE classes SET class_name = ?, school_year = ? WHERE id = ?', [class_name, school_year, id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kelas tidak ditemukan' });
        }
        res.status(200).json({ message: 'Kelas berhasil diperbarui' });
    } catch (error) {
        res.status(500).json({ message: 'Gagal memperbarui kelas' });
    }
};

// Menghapus kelas
exports.deleteClass = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM classes WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kelas tidak ditemukan' });
        }
        res.status(200).json({ message: 'Kelas berhasil dihapus' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ message: 'Gagal menghapus: Masih ada siswa di kelas ini.' });
        }
        res.status(500).json({ message: 'Gagal menghapus kelas' });
    }
};
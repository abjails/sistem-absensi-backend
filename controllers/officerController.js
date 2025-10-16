// backend/controllers/officerController.js
const db = require('../config/db');
const bcrypt = require('bcryptjs');

// Mendapatkan semua data petugas (menggabungkan tabel users dan officers)
exports.getAllOfficers = async (req, res) => {
    try {
        const query = `
            SELECT 
                o.id AS officer_id, 
                o.full_name, 
                u.email, 
                u.id AS user_id 
            FROM officers o
            JOIN users u ON o.user_id = u.id
            ORDER BY o.full_name ASC
        `;
        const [officers] = await db.query(query);
        res.status(200).json(officers);
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

// Menambah petugas baru (proses transaksi)
exports.createOfficer = async (req, res) => {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'Semua kolom harus diisi' });
    }

    const connection = await db.getConnection(); // Dapatkan koneksi untuk transaksi
    try {
        await connection.beginTransaction(); // Mulai transaksi

        // 1. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 2. Buat user baru di tabel 'users'
        const [userResult] = await connection.query(
            'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
            [email, hashedPassword, 'officer']
        );
        const newUserId = userResult.insertId;

        // 3. Buat officer baru di tabel 'officers' menggunakan user_id
        await connection.query(
            'INSERT INTO officers (user_id, full_name) VALUES (?, ?)',
            [newUserId, full_name]
        );

        await connection.commit(); // Jika semua berhasil, simpan perubahan
        res.status(201).json({ message: 'Petugas berhasil ditambahkan' });

    } catch (error) {
        await connection.rollback(); // Jika ada kesalahan, batalkan semua perubahan
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email sudah terdaftar.' });
        }
        res.status(500).json({ message: 'Gagal menambah petugas' });
    } finally {
        connection.release(); // Selalu lepaskan koneksi
    }
};

// Mengubah data petugas
exports.updateOfficer = async (req, res) => {
    const { officer_id } = req.params;
    const { user_id, full_name, email, password } = req.body;

    if (!full_name || !email) {
        return res.status(400).json({ message: 'Nama dan email harus diisi' });
    }
    
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Update tabel officers
        await connection.query('UPDATE officers SET full_name = ? WHERE id = ?', [full_name, officer_id]);

        // 2. Update tabel users
        await connection.query('UPDATE users SET email = ? WHERE id = ?', [email, user_id]);

        // 3. Jika ada password baru, hash dan update password
        if (password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            await connection.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, user_id]);
        }

        await connection.commit();
        res.status(200).json({ message: 'Data petugas berhasil diperbarui' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Gagal memperbarui data petugas' });
    } finally {
        connection.release();
    }
};

// Menghapus petugas
exports.deleteOfficer = async (req, res) => {
    const { officer_id } = req.params;
    const { user_id } = req.body; // Kita butuh user_id untuk menghapus dari tabel users

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // Hapus dari tabel officers dulu
        await connection.query('DELETE FROM officers WHERE id = ?', [officer_id]);
        
        // Lalu hapus dari tabel users
        await connection.query('DELETE FROM users WHERE id = ?', [user_id]);

        await connection.commit();
        res.status(200).json({ message: 'Petugas berhasil dihapus' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Gagal menghapus petugas' });
    } finally {
        connection.release();
    }
};
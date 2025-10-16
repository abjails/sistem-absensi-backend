// File: routes/studentRoutes.js
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

// Lindungi semua rute di bawah ini dengan middleware 'protect'
router.use(protect);

// /api/students/
router.route('/')
    .post(studentController.createStudent)   // Membuat siswa baru
    .get(studentController.getAllStudents); // Mendapatkan semua siswa

// /api/students/:id
router.route('/:id')
    .put(studentController.updateStudent)   // Mengubah data siswa berdasarkan ID
    .delete(studentController.deleteStudent); // Menghapus siswa berdasarkan ID

module.exports = router;
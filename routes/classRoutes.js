// backend/routes/classRoutes.js
const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const { protect } = require('../middleware/authMiddleware');

// Rute untuk /api/classes
router.route('/')
    .get(protect, classController.getAllClasses)   // Mengambil semua kelas
    .post(protect, classController.createClass);    // Menambah kelas baru

// Rute untuk /api/classes/:id
router.route('/:id')
    .put(protect, classController.updateClass)     // Mengubah kelas berdasarkan ID
    .delete(protect, classController.deleteClass);  // Menghapus kelas berdasarkan ID

module.exports = router;
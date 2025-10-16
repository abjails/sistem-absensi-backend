// backend/routes/officerRoutes.js
const express = require('express');
const router = express.Router();
const officerController = require('../controllers/officerController');
const { protect } = require('../middleware/authMiddleware');

// /api/officers
router.route('/')
    .get(protect, officerController.getAllOfficers)
    .post(protect, officerController.createOfficer);

// /api/officers/:officer_id
router.route('/:officer_id')
    .put(protect, officerController.updateOfficer)
    .delete(protect, officerController.deleteOfficer);

module.exports = router;
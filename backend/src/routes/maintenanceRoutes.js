const express = require('express');
const { getAllReports, createReport, updateReportStatus } = require('../controllers/maintenanceController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getAllReports);
router.post('/', protect, createReport);
router.put('/:id', protect, updateReportStatus);

module.exports = router;

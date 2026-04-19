// Report Routes — Admin analytics endpoints
const express = require('express');
const {
  getDashboardStats,
  getBookingsSummary,
  getRoomOccupancy,
  getRecentActivity,
} = require('../controllers/reportController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All report routes require admin access
router.get('/dashboard', protect, adminOnly, getDashboardStats);
router.get('/bookings-summary', protect, adminOnly, getBookingsSummary);
router.get('/room-occupancy', protect, adminOnly, getRoomOccupancy);
router.get('/recent-activity', protect, adminOnly, getRecentActivity);

module.exports = router;

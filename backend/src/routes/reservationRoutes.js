// Reservation Routes
const express = require('express');
const { body } = require('express-validator');
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  cancelReservation,
} = require('../controllers/reservationController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Reservation validation
const reservationValidation = [
  body('roomId').isInt({ min: 1 }).withMessage('Valid room ID is required'),
  body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
  body('guestCount').isInt({ min: 1 }).withMessage('Guest count must be at least 1'),
];

// Customer routes (protected)
router.get('/my', protect, getMyReservations);
router.post('/', protect, reservationValidation, createReservation);
router.delete('/:id', protect, cancelReservation);

// Admin routes
router.get('/', protect, adminOnly, getAllReservations);
router.get('/:id', protect, getReservationById);
router.patch('/:id/status', protect, adminOnly, updateReservationStatus);

module.exports = router;

// Room Routes
const express = require('express');
const { body } = require('express-validator');
const {
  getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom,
} = require('../controllers/roomController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Room validation rules
const roomValidation = [
  body('roomNumber').trim().notEmpty().withMessage('Room number is required'),
  body('type')
    .isIn(['STANDARD', 'DELUXE', 'SUITE', 'PRESIDENTIAL', 'FAMILY'])
    .withMessage('Invalid room type'),
  body('pricePerNight').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('amenities').notEmpty().withMessage('Amenities are required'),
];

// Public routes — anyone can view rooms
router.get('/', getAllRooms);
router.get('/:id', getRoomById);

// Admin-only routes
router.post('/', protect, adminOnly, roomValidation, createRoom);
router.put('/:id', protect, adminOnly, updateRoom);
router.delete('/:id', protect, adminOnly, deleteRoom);

module.exports = router;

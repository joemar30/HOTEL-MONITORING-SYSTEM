const express = require('express');
const { getAllPayments, processPayment } = require('../controllers/paymentController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, adminOnly, getAllPayments);
router.post('/:reservationId', protect, processPayment);

module.exports = router;

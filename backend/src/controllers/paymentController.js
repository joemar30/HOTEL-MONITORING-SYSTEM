const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/payments
 * Get all payments (Admin only)
 */
const getAllPayments = async (req, res) => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        reservation: {
          include: {
            user: { select: { name: true, email: true } },
            room: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payments', error: error.message });
  }
};

/**
 * POST /api/payments/:reservationId
 * Process a payment for a reservation
 */
const processPayment = async (req, res) => {
  const { reservationId } = req.params;
  const { amount, method, status, reference } = req.body;
  const userId = req.user.id;
  const isAdmin = req.user.role === 'ADMIN';

  try {
    // Verify reservation ownership if not admin
    const reservation = await prisma.reservation.findUnique({
      where: { id: parseInt(reservationId) }
    });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found' });
    }

    if (!isAdmin && reservation.userId !== userId) {
      return res.status(403).json({ message: 'Not authorized to pay for this reservation' });
    }

    const payment = await prisma.payment.create({
      data: {
        reservationId: parseInt(reservationId),
        amount: parseFloat(amount),
        method: method || 'CASH',
        status: status || 'PAID',
        reference,
        paidAt: (status === 'PAID') ? new Date() : null
      }
    });

    res.status(201).json({ message: 'Payment recorded successfully', payment });
  } catch (error) {
    res.status(500).json({ message: 'Error recording payment', error: error.message });
  }
};

module.exports = { getAllPayments, processPayment };

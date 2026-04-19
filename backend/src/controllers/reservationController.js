// Reservation Controller — booking logic with date conflict detection
const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

/**
 * Check if a room has conflicting reservations for the given dates
 */
const hasDateConflict = async (roomId, checkIn, checkOut, excludeId = null) => {
  const where = {
    roomId,
    status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] },
    OR: [
      { checkIn: { lt: checkOut }, checkOut: { gt: checkIn } },
    ],
  };

  if (excludeId) where.id = { not: excludeId };

  const conflict = await prisma.reservation.findFirst({ where });
  return !!conflict;
};

/**
 * POST /api/reservations
 * Create a new reservation (Customer)
 */
const createReservation = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { roomId, checkIn, checkOut, guestCount, specialRequest } = req.body;
    const userId = req.user.id;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);

    // Validate dates
    if (checkInDate >= checkOutDate) {
      return res.status(400).json({ message: 'Check-out must be after check-in date.' });
    }
    if (checkInDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({ message: 'Check-in date cannot be in the past.' });
    }

    // Verify room exists and is available
    const room = await prisma.room.findUnique({ where: { id: parseInt(roomId) } });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }
    if (!room.isAvailable) {
      return res.status(400).json({ message: 'Room is currently not available.' });
    }

    // Check guest count
    if (parseInt(guestCount) > room.capacity) {
      return res.status(400).json({
        message: `Room capacity is ${room.capacity} guests. You requested ${guestCount}.`,
      });
    }

    // Check for date conflicts
    const conflict = await hasDateConflict(parseInt(roomId), checkInDate, checkOutDate);
    if (conflict) {
      return res.status(409).json({
        message: 'Room is already booked for the selected dates. Please choose different dates.',
      });
    }

    // Calculate total amount
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * room.pricePerNight;

    // Create reservation
    const reservation = await prisma.reservation.create({
      data: {
        userId,
        roomId: parseInt(roomId),
        checkIn: checkInDate,
        checkOut: checkOutDate,
        totalAmount,
        guestCount: parseInt(guestCount),
        specialRequest: specialRequest || null,
        status: 'PENDING',
      },
      include: {
        room: { select: { roomNumber: true, type: true, pricePerNight: true } },
        user: { select: { name: true, email: true } },
      },
    });

    res.status(201).json({
      message: 'Reservation created successfully! Awaiting approval.',
      reservation,
      nights,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reservations/my
 * Get all reservations for the logged-in user
 */
const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { userId: req.user.id },
      include: {
        room: {
          select: {
            roomNumber: true, type: true, pricePerNight: true,
            imageUrl: true, amenities: true, floor: true,
          },
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ reservations, total: reservations.length });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reservations   [ADMIN ONLY]
 * Get all reservations with filters
 */
const getAllReservations = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = status ? { status: status.toUpperCase() } : {};

    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          room: { select: { roomNumber: true, type: true, pricePerNight: true, floor: true } },
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.reservation.count({ where }),
    ]);

    res.json({
      reservations,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reservations/:id
 * Get a single reservation by ID
 */
const getReservationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reservation = await prisma.reservation.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        room: true,
        payments: true,
      },
    });

    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    // Users can only see their own reservations
    if (req.user.role !== 'ADMIN' && reservation.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ reservation });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/reservations/:id/status   [ADMIN ONLY]
 * Update reservation status (Approve / Cancel / Check-in / Complete)
 */
const updateReservationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'APPROVED', 'CANCELLED', 'COMPLETED', 'CHECKED_IN'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const reservation = await prisma.reservation.findUnique({ where: { id: parseInt(id) } });
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    const updated = await prisma.reservation.update({
      where: { id: parseInt(id) },
      data: { status },
      include: {
        user: { select: { name: true, email: true } },
        room: { select: { roomNumber: true, type: true } },
      },
    });

    res.json({ message: `Reservation ${status.toLowerCase()} successfully.`, reservation: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/reservations/:id
 * Cancel a reservation (user cancels their own / admin cancels any)
 */
const cancelReservation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reservation = await prisma.reservation.findUnique({ where: { id: parseInt(id) } });
    if (!reservation) {
      return res.status(404).json({ message: 'Reservation not found.' });
    }

    // Users can only cancel their own reservations
    if (req.user.role !== 'ADMIN' && reservation.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    // Cannot cancel already completed/checked-in
    if (['COMPLETED', 'CHECKED_IN'].includes(reservation.status)) {
      return res.status(400).json({ message: 'Cannot cancel a completed or checked-in reservation.' });
    }

    const updated = await prisma.reservation.update({
      where: { id: parseInt(id) },
      data: { status: 'CANCELLED' },
    });

    res.json({ message: 'Reservation cancelled successfully.', reservation: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  cancelReservation,
};

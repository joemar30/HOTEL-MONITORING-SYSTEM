// Room Controller — CRUD operations for hotel rooms
const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

/**
 * GET /api/rooms
 * Get all rooms with optional filters
 */
const getAllRooms = async (req, res, next) => {
  try {
    const { type, minPrice, maxPrice, capacity, available, checkIn, checkOut } = req.query;

    const where = {};

    // Filter by room type
    if (type) where.type = type.toUpperCase();

    // Filter by price range
    if (minPrice || maxPrice) {
      where.pricePerNight = {};
      if (minPrice) where.pricePerNight.gte = parseFloat(minPrice);
      if (maxPrice) where.pricePerNight.lte = parseFloat(maxPrice);
    }

    // Filter by capacity
    if (capacity) where.capacity = { gte: parseInt(capacity) };

    // Filter by availability
    if (available !== undefined) {
      where.isAvailable = available === 'true';
    }

    // Filter by date availability (exclude rooms with conflicting reservations)
    if (checkIn && checkOut) {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);

      // Check for valid dates to prevent Prisma errors
      if (!isNaN(checkInDate.getTime()) && !isNaN(checkOutDate.getTime())) {
        // Find rooms that have conflicting reservations
        const conflictingRooms = await prisma.reservation.findMany({
          where: {
            status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] },
            OR: [
              { checkIn: { lt: checkOutDate }, checkOut: { gt: checkInDate } },
            ],
          },
          select: { roomId: true },
        });

        const conflictingRoomIds = conflictingRooms.map((r) => r.roomId);
        if (conflictingRoomIds.length > 0) {
          where.id = { notIn: conflictingRoomIds };
        }
      }
    }

    const rooms = await prisma.room.findMany({
      where,
      orderBy: [{ floor: 'asc' }, { roomNumber: 'asc' }],
      include: {
        _count: { select: { reservations: true } },
      },
    });

    res.json({ rooms, total: rooms.length });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/rooms/:id
 * Get a single room by ID
 */
const getRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({
      where: { id: parseInt(id) },
      include: {
        reservations: {
          where: { status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] } },
          select: { checkIn: true, checkOut: true, status: true },
          orderBy: { checkIn: 'asc' },
        },
      },
    });

    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    res.json({ room });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/rooms   [ADMIN ONLY]
 * Create a new room
 */
const createRoom = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { roomNumber, type, description, pricePerNight, capacity, amenities, floor, imageUrl } = req.body;

    // Check for duplicate room number
    const existing = await prisma.room.findUnique({ where: { roomNumber } });
    if (existing) {
      return res.status(409).json({ message: `Room number ${roomNumber} already exists.` });
    }

    const room = await prisma.room.create({
      data: {
        roomNumber,
        type: type.toUpperCase(),
        description,
        pricePerNight: parseFloat(pricePerNight),
        capacity: parseInt(capacity),
        amenities: Array.isArray(amenities) ? amenities.join(',') : amenities,
        floor: parseInt(floor) || 1,
        imageUrl,
        isAvailable: true,
      },
    });

    res.status(201).json({ message: 'Room created successfully.', room });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/rooms/:id   [ADMIN ONLY]
 * Update an existing room
 */
const updateRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { roomNumber, type, description, pricePerNight, capacity, amenities, floor, imageUrl, isAvailable } = req.body;

    const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    // Check if new room number conflicts with another room
    if (roomNumber && roomNumber !== room.roomNumber) {
      const conflict = await prisma.room.findUnique({ where: { roomNumber } });
      if (conflict) {
        return res.status(409).json({ message: `Room number ${roomNumber} is already taken.` });
      }
    }

    const updated = await prisma.room.update({
      where: { id: parseInt(id) },
      data: {
        ...(roomNumber && { roomNumber }),
        ...(type && { type: type.toUpperCase() }),
        ...(description !== undefined && { description }),
        ...(pricePerNight && { pricePerNight: parseFloat(pricePerNight) }),
        ...(capacity && { capacity: parseInt(capacity) }),
        ...(amenities && { amenities: Array.isArray(amenities) ? amenities.join(',') : amenities }),
        ...(floor && { floor: parseInt(floor) }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(isAvailable !== undefined && { isAvailable }),
      },
    });

    res.json({ message: 'Room updated successfully.', room: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/rooms/:id   [ADMIN ONLY]
 * Delete a room
 */
const deleteRoom = async (req, res, next) => {
  try {
    const { id } = req.params;

    const room = await prisma.room.findUnique({ where: { id: parseInt(id) } });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    // Prevent deletion if active reservations exist
    const activeReservations = await prisma.reservation.count({
      where: {
        roomId: parseInt(id),
        status: { in: ['PENDING', 'APPROVED', 'CHECKED_IN'] },
      },
    });

    if (activeReservations > 0) {
      return res.status(400).json({
        message: 'Cannot delete room with active reservations. Cancel them first.',
      });
    }

    await prisma.room.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Room deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom };

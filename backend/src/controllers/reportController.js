// Report Controller — analytics and summaries for admin dashboard
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * GET /api/reports/dashboard
 * Overall dashboard stats for admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalRooms,
      availableRooms,
      totalReservations,
      pendingReservations,
      approvedReservations,
      totalUsers,
      revenueResult,
    ] = await Promise.all([
      prisma.room.count(),
      prisma.room.count({ where: { isAvailable: true } }),
      prisma.reservation.count(),
      prisma.reservation.count({ where: { status: 'PENDING' } }),
      prisma.reservation.count({ where: { status: 'APPROVED' } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.reservation.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['APPROVED', 'COMPLETED', 'CHECKED_IN'] } },
      }),
    ]);

    const occupancyRate = totalRooms > 0
      ? Math.round(((totalRooms - availableRooms) / totalRooms) * 100)
      : 0;

    res.json({
      stats: {
        totalRooms,
        availableRooms,
        occupiedRooms: totalRooms - availableRooms,
        occupancyRate,
        totalReservations,
        pendingReservations,
        approvedReservations,
        totalUsers,
        totalRevenue: revenueResult._sum.totalAmount || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/bookings-summary
 * Monthly bookings breakdown
 */
const getBookingsSummary = async (req, res, next) => {
  try {
    const reservations = await prisma.reservation.findMany({
      select: {
        status: true,
        totalAmount: true,
        createdAt: true,
        checkIn: true,
        checkOut: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    // Group by month
    const monthlyData = {};
    reservations.forEach((res) => {
      const month = new Date(res.createdAt).toLocaleString('default', {
        month: 'short', year: 'numeric',
      });
      if (!monthlyData[month]) {
        monthlyData[month] = { month, bookings: 0, revenue: 0, cancelled: 0 };
      }
      monthlyData[month].bookings++;
      if (['APPROVED', 'COMPLETED', 'CHECKED_IN'].includes(res.status)) {
        monthlyData[month].revenue += res.totalAmount;
      }
      if (res.status === 'CANCELLED') {
        monthlyData[month].cancelled++;
      }
    });

    const summary = Object.values(monthlyData).slice(0, 6).reverse();

    res.json({ summary });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/room-occupancy
 * Room type occupancy breakdown
 */
const getRoomOccupancy = async (req, res, next) => {
  try {
    const rooms = await prisma.room.findMany({
      include: {
        _count: {
          select: {
            reservations: true,
          },
        },
      },
    });

    // Group by room type
    const byType = {};
    rooms.forEach((room) => {
      if (!byType[room.type]) {
        byType[room.type] = { type: room.type, total: 0, available: 0, bookings: 0 };
      }
      byType[room.type].total++;
      if (room.isAvailable) byType[room.type].available++;
      byType[room.type].bookings += room._count.reservations;
    });

    res.json({ occupancy: Object.values(byType) });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/recent-activity
 * Recent reservations for activity feed
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const recentReservations = await prisma.reservation.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        room: { select: { roomNumber: true, type: true } },
      },
    });

    res.json({ activity: recentReservations });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getBookingsSummary, getRoomOccupancy, getRecentActivity };

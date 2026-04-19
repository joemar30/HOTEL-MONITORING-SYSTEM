const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET /api/maintenance
 * Get all reports (Admin/Staff only)
 */
const getAllReports = async (req, res) => {
  try {
    const isManagement = req.user.role === 'ADMIN' || req.user.role === 'STAFF';
    const where = isManagement ? {} : { userId: req.user.id };

    const reports = await prisma.maintenanceReport.findMany({
      where,
      include: {
        room: true,
        reportedBy: { select: { name: true, email: true } }
      },
      orderBy: { recordedAt: 'desc' }
    });
    res.json({ reports });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching reports', error: error.message });
  }
};

/**
 * POST /api/maintenance
 * Create a new report
 */
const createReport = async (req, res) => {
  const { roomId, issue, priority } = req.body;
  try {
    const report = await prisma.maintenanceReport.create({
      data: {
        roomId: parseInt(roomId),
        userId: req.user.id,
        issue,
        priority: priority || 'LOW',
      }
    });
    
    // Also update room status if urgent
    if (priority === 'URGENT') {
      await prisma.room.update({
        where: { id: parseInt(roomId) },
        data: { status: 'MAINTENANCE' }
      });
    }

    res.status(201).json({ message: 'Report created', report });
  } catch (error) {
    res.status(500).json({ message: 'Error creating report', error: error.message });
  }
};

/**
 * PUT /api/maintenance/:id
 * Update status (Staff/Admin)
 */
const updateReportStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const data = { status };
    if (status === 'RESOLVED') {
      data.resolvedAt = new Date();
    }

    const report = await prisma.maintenanceReport.update({
      where: { id: parseInt(id) },
      data
    });

    // If resolved, potentially check room status
    if (status === 'RESOLVED') {
       // logic to set room back to AVAILABLE if it was in MAINTENANCE
       // (Simplified: we let admin handle room status manually in Room management for now)
    }

    res.json({ message: 'Status updated', report });
  } catch (error) {
    res.status(500).json({ message: 'Error updating report', error: error.message });
  }
};

module.exports = { getAllReports, createReport, updateReportStatus };

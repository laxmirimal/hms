import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/authMiddleware';
import { checkPermission } from '../middleware/checkPermission';

const router = Router();
const prisma = new PrismaClient();

// Apply authentication to all routes
router.use(authenticateToken);

// Get all rooms with optional filters
router.get('/', async (req, res) => {
    try {
        const { status, isBlocked } = req.query;

        const where: any = {};
        if (status) where.status = status;
        if (isBlocked !== undefined) where.isBlocked = isBlocked === 'true';

        const rooms = await prisma.room.findMany({
            where,
            include: {
                roomType: true
            },
            orderBy: { number: 'asc' }
        });

        res.json(rooms);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch rooms' });
    }
});

// Create new room (Super Admin only)
router.post('/', checkPermission('SUPERADMIN'), async (req, res) => {
    try {
        const { number, roomTypeId, tariff } = req.body;

        const room = await prisma.room.create({
            data: {
                number,
                roomTypeId: parseInt(roomTypeId),
                tariff: parseFloat(tariff),
                status: 'AVAILABLE'
            },
            include: {
                roomType: true
            }
        });

        res.status(201).json(room);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create room' });
    }
});

// Update room (Super Admin only)
router.put('/:id', checkPermission('SUPERADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { number, roomTypeId, tariff, status } = req.body;

        const room = await prisma.room.update({
            where: { id: parseInt(id) },
            data: {
                number,
                roomTypeId: parseInt(roomTypeId),
                tariff: parseFloat(tariff),
                status
            },
            include: {
                roomType: true
            }
        });

        res.json(room);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update room' });
    }
});

// Block/Unblock room (Super Admin only)
router.put('/:id/block', checkPermission('SUPERADMIN'), async (req, res) => {
    try {
        const { id } = req.params;
        const { isBlocked, blockReason } = req.body;

        const room = await prisma.room.update({
            where: { id: parseInt(id) },
            data: {
                isBlocked,
                blockReason: isBlocked ? blockReason : null
            }
        });

        res.json(room);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to block/unblock room' });
    }
});

// Delete room (Super Admin only)
router.delete('/:id', checkPermission('SUPERADMIN'), async (req, res) => {
    try {
        const { id } = req.params;

        // Check if room has any bookings
        const bookingsCount = await prisma.booking.count({
            where: { roomId: parseInt(id) }
        });

        if (bookingsCount > 0) {
            return res.status(400).json({ error: 'Cannot delete room with existing bookings' });
        }

        await prisma.room.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Room deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete room' });
    }
});

export default router;

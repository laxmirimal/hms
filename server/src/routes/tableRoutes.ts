import { Router } from 'express';
import prisma from '../prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';

const router = Router();

// Admin routes for table management
router.use(authenticateToken, authorizeRole(['SUPERADMIN', 'ADMIN', 'RECEPTIONIST', 'WAITER']));

router.get('/', async (req, res) => {
    try {
        const tables = await prisma.table.findMany({
            include: {
                orders: {
                    where: { status: { notIn: ['COMPLETED', 'CANCELLED'] } }
                }
            }
        });
        res.json(tables);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tables' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { number, capacity } = req.body;
        const table = await prisma.table.create({
            data: {
                number,
                capacity: parseInt(capacity),
                status: 'AVAILABLE'
            }
        });
        res.status(201).json(table);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create table' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { number, capacity, status } = req.body;
        const table = await prisma.table.update({
            where: { id: parseInt(id) },
            data: {
                number,
                capacity: capacity ? parseInt(capacity) : undefined,
                status
            }
        });
        res.json(table);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update table' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.table.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Table deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete table' });
    }
});

export default router;

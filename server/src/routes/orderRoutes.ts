import { Router } from 'express';
import prisma from '../prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';

const router = Router();

// Guest QR Order Creation (Public)
router.post('/public', async (req, res) => {
    try {
        const { guestName, roomNumber, tableId, items, waiterId } = req.body;

        let bookingId: number | null = null;

        // If room service, find active booking
        if (roomNumber) {
            const activeBooking = await prisma.booking.findFirst({
                where: {
                    room: { number: roomNumber },
                    status: 'CHECKED_IN'
                },
                orderBy: { checkIn: 'desc' }
            });
            if (activeBooking) {
                bookingId = activeBooking.id;
            }
        }

        // Create the order
        const order = await prisma.order.create({
            data: {
                guestName,
                roomNumber,
                tableId: tableId ? (typeof tableId === 'string' ? parseInt(tableId) : tableId) : null,
                bookingId,
                staffId: waiterId ? (typeof waiterId === 'string' ? parseInt(waiterId) : waiterId) : null,
                status: 'PENDING',
                items: {
                    create: items.map((item: any) => ({
                        menuItemId: item.id,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            }
        });

        // Calculate total amount
        const total = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
        const updatedOrder = await prisma.order.update({
            where: { id: order.id },
            data: { totalAmount: total },
            include: { items: { include: { menuItem: true } } }
        });

        res.status(201).json(updatedOrder);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to place order' });
    }
});

// Get single order
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const order = await prisma.order.findUnique({
            where: { id: parseInt(id) },
            include: {
                items: { include: { menuItem: true } },
                table: true,
                staff: { select: { name: true } },
                booking: { include: { guest: true, room: true } }
            }
        });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Admin/Waiter routes
router.use(authenticateToken);

// Create Manual Order (Staff)
router.post('/', async (req: any, res: any) => {
    try {
        const { guestName, roomNumber, tableId, items } = req.body;
        const staffId = req.user?.id;

        let bookingId: number | null = null;
        if (roomNumber) {
            const activeBooking = await prisma.booking.findFirst({
                where: { room: { number: roomNumber }, status: 'CHECKED_IN' },
                orderBy: { checkIn: 'desc' }
            });
            if (activeBooking) bookingId = activeBooking.id;
        }

        const totalAmount = items.reduce((sum: number, item: any) => {
            const menuItem = item.menuItem || item;
            return sum + ((menuItem.price || 0) * item.quantity);
        }, 0);

        const order = await prisma.order.create({
            data: {
                guestName,
                roomNumber,
                tableId: tableId ? parseInt(tableId) : null,
                bookingId,
                staffId,
                status: 'PENDING',
                totalAmount,
                items: {
                    create: items.map((item: any) => ({
                        menuItemId: item.menuItemId || item.id,
                        quantity: item.quantity,
                        price: item.price
                    }))
                }
            },
            include: { items: { include: { menuItem: true } } }
        });

        res.status(201).json(order);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create manual order' });
    }
});

// Get all orders (with filters)
router.get('/', async (req, res) => {
    try {
        const { status, tableId, bookingId } = req.query;
        const orders = await prisma.order.findMany({
            where: {
                status: status as string || undefined,
                tableId: tableId ? parseInt(tableId as string) : undefined,
                bookingId: bookingId ? parseInt(bookingId as string) : undefined,
            },
            include: {
                items: { include: { menuItem: true } },
                table: true,
                staff: { select: { name: true } },
                booking: { include: { guest: true, room: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Update order status
router.put('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const order = await prisma.order.update({
            where: { id: parseInt(id) },
            data: { status }
        });

        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order status' });
    }
});

// Delete/Cancel order
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Ideally cancel rather than delete, but user asked for CRUD
        await prisma.orderItem.deleteMany({ where: { orderId: parseInt(id) } });
        await prisma.order.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Order deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete order' });
    }
});

// Checkout restaurant order (for non-room service)
router.post('/:id/checkout', async (req, res) => {
    try {
        const { id } = req.params;
        const { method, amount, discountId } = req.body;

        const order = await prisma.order.findUnique({
            where: { id: parseInt(id) },
            include: { items: true }
        });

        if (!order) return res.status(404).json({ error: 'Order not found' });

        // Update stock
        for (const item of order.items) {
            await prisma.menuItem.update({
                where: { id: item.menuItemId },
                data: { stock: { decrement: item.quantity } }
            });
        }

        // Create transaction
        await prisma.transaction.create({
            data: {
                orderId: order.id,
                amount: parseFloat(amount),
                type: 'DEBIT',
                method: method || 'CASH'
            }
        });

        await prisma.order.update({
            where: { id: order.id },
            data: { status: 'COMPLETED' }
        });

        res.json({ message: 'Order checkout successful' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Checkout failed' });
    }
});

// Get all restaurant transactions
router.get('/transactions/all', async (req, res) => {
    try {
        const transactions = await prisma.transaction.findMany({
            where: { orderId: { not: null } },
            include: { order: { include: { table: true } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

export default router;

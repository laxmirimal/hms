import { Router } from 'express';
import prisma from '../prisma/client';
import { authenticateToken } from '../middleware/authMiddleware';
import { checkPermission } from '../middleware/checkPermission';

const router = Router();

// Apply authentication and super admin check
router.use(authenticateToken, checkPermission('SUPERADMIN'));

// Get financial reports
router.get('/financial', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Build date filter
        const dateFilter: any = {};
        if (startDate) {
            dateFilter.gte = new Date(startDate as string);
        }
        if (endDate) {
            dateFilter.lte = new Date(endDate as string);
        }

        // Calculate Income (from checked-out bookings)
        const bookings = await prisma.booking.findMany({
            where: {
                status: 'CHECKED_OUT',
                ...(Object.keys(dateFilter).length > 0 && {
                    actualCheckOut: dateFilter
                })
            },
            include: {
                room: true
            }
        });

        const totalIncome = bookings.reduce((sum, booking) => {
            return sum + booking.totalAmount + booking.lateCheckoutFee;
        }, 0);

        // Calculate Expenses (from purchase bills)
        const purchaseBills = await prisma.purchaseBill.findMany({
            where: {
                ...(Object.keys(dateFilter).length > 0 && {
                    billDate: dateFilter
                })
            }
        });

        const totalExpense = purchaseBills.reduce((sum, bill) => sum + bill.totalAmount, 0);

        // Calculate Credits (unpaid amounts in purchase bills)
        const credits = purchaseBills.reduce((sum, bill) => {
            return sum + (bill.totalAmount - bill.paidAmount);
        }, 0);

        // Calculate Debits (advance payments not yet checked out)
        const activeBookings = await prisma.booking.findMany({
            where: {
                status: { in: ['RESERVED', 'CHECKED_IN'] }
            }
        });

        const debits = activeBookings.reduce((sum, booking) => sum + booking.advanceAmount, 0);

        // Profit/Loss
        const profit = totalIncome - totalExpense;

        res.json({
            income: totalIncome,
            expense: totalExpense,
            profit,
            credits,
            debits,
            bookingsCount: bookings.length,
            purchaseBillsCount: purchaseBills.length
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch financial reports' });
    }
});

// Get detailed income breakdown
router.get('/income-breakdown', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const dateFilter: any = {};
        if (startDate) dateFilter.gte = new Date(startDate as string);
        if (endDate) dateFilter.lte = new Date(endDate as string);

        const bookings = await prisma.booking.findMany({
            where: {
                status: 'CHECKED_OUT',
                ...(Object.keys(dateFilter).length > 0 && {
                    actualCheckOut: dateFilter
                })
            },
            include: {
                guest: true,
                room: true
            },
            orderBy: { actualCheckOut: 'desc' }
        });

        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch income breakdown' });
    }
});

// Get detailed expense breakdown
router.get('/expense-breakdown', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const dateFilter: any = {};
        if (startDate) dateFilter.gte = new Date(startDate as string);
        if (endDate) dateFilter.lte = new Date(endDate as string);

        const purchaseBills = await prisma.purchaseBill.findMany({
            where: {
                ...(Object.keys(dateFilter).length > 0 && {
                    billDate: dateFilter
                })
            },
            include: {
                party: true,
                items: true
            },
            orderBy: { billDate: 'desc' }
        });

        res.json(purchaseBills);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch expense breakdown' });
    }
});

export default router;

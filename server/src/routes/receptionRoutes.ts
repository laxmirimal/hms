import { Router } from 'express';
import prisma from '../prisma/client';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';

const router = Router();

// Middleware: Only RECEPTIONIST, ADMIN, SUPERADMIN, HOUSEKEEPING can access
router.use(authenticateToken, authorizeRole(['RECEPTIONIST', 'ADMIN', 'SUPERADMIN', 'HOUSEKEEPING']));

// ===== DASHBOARD STATS =====
router.get('/dashboard-stats', async (req, res) => {
    try {
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        // 1. Arrivals Today (Check-in date is today)
        const arrivalsToday = await prisma.booking.count({
            where: {
                checkIn: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        // 2. Departures Today (Expected Checkout is today)
        const departuresToday = await prisma.booking.count({
            where: {
                expectedCheckOut: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        // 3. In-House Guests (Status is CHECKED_IN)
        const inHouseGuests = await prisma.booking.count({
            where: {
                status: 'CHECKED_IN'
            }
        });

        // 4. Room Stats
        const totalRooms = await prisma.room.count();
        const availableRooms = await prisma.room.count({ where: { status: 'AVAILABLE' } });
        const occupiedRooms = await prisma.room.count({ where: { status: 'OCCUPIED' } });
        const dirtyRooms = await prisma.room.count({ where: { status: 'DIRTY' } });
        const maintenanceRooms = await prisma.room.count({ where: { status: 'MAINTENANCE' } });

        // 5. Upcoming Bookings (Arrivals today with status RESERVED)
        const upcomingArrivals = await prisma.booking.findMany({
            where: {
                checkIn: {
                    gte: startOfDay,
                    lte: endOfDay
                },
                status: 'RESERVED'
            },
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } }
            },
            take: 5
        });

        res.json({
            stats: {
                arrivalsToday,
                departuresToday,
                inHouseGuests,
                totalRooms,
                availableRooms,
                occupiedRooms,
                dirtyRooms,
                maintenanceRooms,
                // New Stats
                totalParties: await prisma.party.count(),
                totalBookings: await prisma.booking.count(),
                totalGuests: await prisma.guest.count(),
                totalPurchaseBills: await prisma.purchaseBill.count(),
                totalPurchaseAmount: (await prisma.purchaseBill.aggregate({ _sum: { totalAmount: true } }))._sum.totalAmount || 0
            },
            upcomingArrivals
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

// ===== BOOKINGS =====

// Get all bookings
router.get('/bookings', async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } }
            },
            orderBy: { checkIn: 'desc' }
        });
        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// Create new booking
router.post('/bookings', async (req, res) => {
    try {
        const { guestId, roomId, checkIn, expectedCheckOut, totalAmount, advanceAmount } = req.body;

        const booking = await prisma.booking.create({
            data: {
                guestId,
                roomId,
                checkIn: new Date(checkIn),
                expectedCheckOut: new Date(expectedCheckOut),
                totalAmount,
                advanceAmount: advanceAmount || 0,
                status: 'RESERVED'
            },
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } }
            }
        });

        // Update room status to BOOKED
        await prisma.room.update({
            where: { id: roomId },
            data: { status: 'OCCUPIED' }
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// Check-in
router.put('/bookings/:id/check-in', async (req, res) => {
    try {
        const { id } = req.params;

        const booking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: {
                status: 'CHECKED_IN'
            },
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } }
            }
        });

        // Update room status to OCCUPIED
        await prisma.room.update({
            where: { id: booking.roomId },
            data: { status: 'OCCUPIED' }
        });

        res.json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to check-in' });
    }
});

// Check-out
router.put('/bookings/:id/check-out', async (req, res) => {
    try {
        const { id } = req.params;
        const { lateCheckoutFee } = req.body;

        const booking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: {
                status: 'CHECKED_OUT',
                actualCheckOut: new Date(),
                lateCheckoutFee: lateCheckoutFee || 0
            },
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } }
            }
        });

        // Update room status to DIRTY (needs cleaning)
        await prisma.room.update({
            where: { id: booking.roomId },
            data: { status: 'DIRTY' }
        });

        res.json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to check-out' });
    }
});

// ===== ROOMS =====

// Get all rooms with status
router.get('/rooms', async (req, res) => {
    try {
        const rooms = await prisma.room.findMany({
            include: {
                // @ts-ignore
                roomType: true,
                bookings: {
                    where: { status: 'CHECKED_IN' },
                    include: { guest: true },
                    take: 1
                }
            },
            orderBy: { number: 'asc' }
        });
        res.json(rooms);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch rooms' });
    }
});

// Update room status
router.put('/rooms/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const room = await prisma.room.update({
            where: { id: parseInt(id) },
            data: { status }
        });

        res.json(room);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update room status' });
    }
});

// ===== PARTIES (Suppliers/Vendors) =====

// Get all parties
router.get('/parties', async (req, res) => {
    try {
        const parties = await prisma.party.findMany({
            orderBy: { name: 'asc' }
        });
        res.json(parties);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch parties' });
    }
});

// Create party
router.post('/parties', async (req, res) => {
    try {
        const { name, type, contactPerson, phone, email, address, gstNumber } = req.body;

        const party = await prisma.party.create({
            data: {
                name,
                type,
                contactPerson,
                phone,
                email,
                address,
                gstNumber
            }
        });

        res.status(201).json(party);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create party' });
    }
});

// ===== PURCHASE BILLS =====

// Get all purchase bills
router.get('/purchase-bills', async (req, res) => {
    try {
        const bills = await prisma.purchaseBill.findMany({
            include: {
                party: true,
                items: true
            },
            orderBy: { billDate: 'desc' }
        });
        res.json(bills);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch purchase bills' });
    }
});

// Create purchase bill
router.post('/purchase-bills', async (req, res) => {
    try {
        const { billNumber, partyId, billDate, totalAmount, paidAmount, status, notes, items } = req.body;

        const bill = await prisma.purchaseBill.create({
            data: {
                billNumber,
                partyId,
                billDate: new Date(billDate),
                totalAmount,
                paidAmount: paidAmount || 0,
                status: status || 'PENDING',
                notes,
                items: {
                    create: items.map((item: any) => ({
                        itemName: item.itemName,
                        quantity: item.quantity,
                        unit: item.unit,
                        rate: item.rate,
                        amount: item.amount
                    }))
                }
            },
            include: {
                party: true,
                items: true
            }
        });

        res.status(201).json(bill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create purchase bill' });
    }
});

// Update purchase bill
router.put('/purchase-bills/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { billNumber, partyId, billDate, totalAmount, paidAmount, status, notes, billType, items } = req.body;

        // Start a transaction to handle items update (delete old, create new)
        const updatedBill = await prisma.$transaction(async (prisma) => {
            // Delete existing items
            await prisma.purchaseItem.deleteMany({
                where: { purchaseBillId: parseInt(id) }
            });

            // Update bill details and recreate items
            return prisma.purchaseBill.update({
                where: { id: parseInt(id) },
                data: {
                    billNumber,
                    partyId,
                    billDate: new Date(billDate),
                    totalAmount,
                    paidAmount: paidAmount || 0,
                    status: status || 'PENDING',
                    // @ts-ignore
                    billType: billType || 'CREDIT',
                    notes,
                    items: {
                        create: items.map((item: any) => ({
                            itemName: item.itemName,
                            quantity: parseFloat(item.quantity),
                            unit: item.unit,
                            rate: parseFloat(item.rate),
                            amount: parseFloat(item.amount)
                        }))
                    }
                },
                include: {
                    party: true,
                    items: true
                }
            });
        });

        res.json(updatedBill);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update purchase bill' });
    }
});

// Delete purchase bill
router.delete('/purchase-bills/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Delete items first (though cascade delete might be handled by DB, explicit is safer if not configured)
        await prisma.purchaseItem.deleteMany({
            where: { purchaseBillId: parseInt(id) }
        });

        await prisma.purchaseBill.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Bill deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to delete purchase bill' });
    }
});

// ===== EXPORTS =====
router.get('/export', async (req, res) => {
    try {
        const { type, date } = req.query;
        let data: any[] = [];
        let csvFields: string[] = [];
        let filename = `export-${type}-${new Date().toISOString().split('T')[0]}.csv`;

        const startOfDay = date ? new Date(new Date(date as string).setHours(0, 0, 0, 0)) : undefined;
        const endOfDay = date ? new Date(new Date(date as string).setHours(23, 59, 59, 999)) : undefined;

        if (type === 'guests') {
            // Export all guests or filtered? User said "download the data of the guests ... and ... specific day data like of bookings"
            // Guests usually don't have a specific "date" unless created date? 
            // We'll export ALL guests if no date, or guests created on date if date provided (if schema has createdAt)
            // Schema likely has createdAt. Let's check schema or just export all for now as user said "download the data of the guests" generally.
            data = await prisma.guest.findMany();
            csvFields = ['id', 'name', 'email', 'phone', 'address', 'documentType'];
        }
        else if (type === 'bookings') {
            const whereClause: any = {};
            if (date) {
                whereClause.checkIn = { gte: startOfDay, lte: endOfDay };
            }
            data = await prisma.booking.findMany({
                where: whereClause,
                // @ts-ignore
                include: { guest: true, room: { include: { roomType: true } } }
            });
            // Flatten data for CSV
            data = data.map(b => ({
                id: b.id,
                guestName: b.guest.name,
                roomNumber: b.room.number,
                checkIn: new Date(b.checkIn).toLocaleDateString(),
                checkOut: new Date(b.expectedCheckOut).toLocaleDateString(),
                status: b.status,
                totalAmount: b.totalAmount,
                advanceAmount: b.advanceAmount
            }));
            csvFields = ['id', 'guestName', 'roomNumber', 'checkIn', 'checkOut', 'status', 'totalAmount', 'advanceAmount'];
        }
        else if (type === 'purchase-bills') {
            const whereClause: any = {};
            if (date) {
                whereClause.billDate = { gte: startOfDay, lte: endOfDay };
            }
            data = await prisma.purchaseBill.findMany({
                where: whereClause,
                include: { party: true }
            });
            data = data.map(b => ({
                id: b.id,
                billNumber: b.billNumber,
                partyName: b.party.name,
                billDate: new Date(b.billDate).toLocaleDateString(),
                totalAmount: b.totalAmount,
                paidAmount: b.paidAmount,
                status: b.status
            }));
            csvFields = ['id', 'billNumber', 'partyName', 'billDate', 'totalAmount', 'paidAmount', 'status'];
        }
        else if (type === 'parties') {
            data = await prisma.party.findMany();
            csvFields = ['id', 'name', 'type', 'contactPerson', 'phone', 'email', 'gstNumber'];
        }
        else {
            return res.status(400).json({ error: 'Invalid export type' });
        }

        // Generate CSV
        const header = csvFields.join(',');
        const rows = data.map(row =>
            csvFields.map(field => {
                const val = row[field] !== null && row[field] !== undefined ? row[field] : '';
                return `"${String(val).replace(/"/g, '""')}"`; // Escape quotes
            }).join(',')
        );
        const csv = [header, ...rows].join('\n');

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(csv);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to export data' });
    }
});

// ===== ESTIMATE BILLS (QUOTATIONS) =====

// Get all estimate bills
router.get('/estimate-bills', async (req, res) => {
    try {
        const bills = await (prisma as any).estimateBill.findMany({
            include: {
                // @ts-ignore
                booking: { include: { room: { include: { roomType: true } } } },
                items: true,
                staff: { select: { id: true, name: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(bills);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch estimate bills' });
    }
});

// Create estimate bill
router.post('/estimate-bills', async (req, res) => {
    try {
        const { bookingId, guestName, guestPhone, totalAmount, notes, items } = req.body;
        // @ts-ignore
        const generatedBy = req.user.userId;

        // @ts-ignore
        const estimate = await (prisma as any).estimateBill.create({
            data: {
                bookingId: bookingId ? parseInt(bookingId) : null,
                guestName,
                guestPhone,
                totalAmount,
                notes,
                generatedBy,
                items: {
                    create: items.map((item: any) => ({
                        description: item.description,
                        quantity: parseFloat(item.quantity),
                        rate: parseFloat(item.rate),
                        amount: parseFloat(item.amount)
                    }))
                }
            },
            include: { items: true }
        });
        res.status(201).json(estimate);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create estimate bill' });
    }
});

// Update estimate bill
router.put('/estimate-bills/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { guestName, guestPhone, totalAmount, notes, items } = req.body;

        const updatedEstimate = await prisma.$transaction(async (prisma) => {
            // @ts-ignore
            await (prisma as any).estimateItem.deleteMany({
                where: { estimateBillId: parseInt(id) }
            });

            // @ts-ignore
            return (prisma as any).estimateBill.update({
                where: { id: parseInt(id) },
                data: {
                    guestName,
                    guestPhone,
                    totalAmount,
                    notes,
                    items: {
                        create: items.map((item: any) => ({
                            description: item.description,
                            quantity: parseFloat(item.quantity),
                            rate: parseFloat(item.rate),
                            amount: parseFloat(item.amount)
                        }))
                    }
                },
                include: { items: true }
            });
        });
        res.json(updatedEstimate);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update estimate bill' });
    }
});

// Get Booking Details by ID
router.get('/bookings/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: {
                guest: true,
                // @ts-ignore
                room: { include: { roomType: true } },
                transactions: true,
                // @ts-ignore
                estimateBills: true,
                orders: {
                    include: { items: { include: { menuItem: true } } }
                }
            }
        });
        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }
        res.json(booking);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch booking details' });
    }
});

// Discount Management
router.get('/discounts', async (req, res) => {
    try {
        const discounts = await prisma.discount.findMany();
        res.json(discounts);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
});

router.post('/discounts', async (req, res) => {
    try {
        const { code, percentage, amount, description, isActive } = req.body;
        const discount = await prisma.discount.create({
            data: {
                code,
                percentage: percentage ? parseFloat(percentage) : null,
                amount: amount ? parseFloat(amount) : null,
                description,
                isActive: isActive !== undefined ? isActive : true
            }
        });
        res.status(201).json(discount);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed' });
    }
});

router.put('/discounts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        const discount = await prisma.discount.update({
            where: { id: parseInt(id) },
            data: {
                code: data.code,
                percentage: data.percentage ? parseFloat(data.percentage) : null,
                amount: data.amount ? parseFloat(data.amount) : null,
                description: data.description,
                isActive: data.isActive
            }
        });
        res.json(discount);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed' });
    }
});

export default router;

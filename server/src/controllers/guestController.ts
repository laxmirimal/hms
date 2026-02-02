import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client';
import prisma from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

// const prisma = new PrismaClient();

// Create Guest
export const createGuest = async (req: AuthRequest, res: Response) => {
    try {
        const { name, address, phone, email, idType, idNumber, documentImage, documentType } = req.body;

        const guest = await prisma.guest.create({
            data: { name, address, phone, email, idType, idNumber }
        });

        // If document image is provided, create document record
        if (documentImage && documentType) {
            await prisma.guestDocument.create({
                data: {
                    guestId: guest.id,
                    type: documentType,
                    url: '', // Empty for now, using documentImage instead
                    documentImage: documentImage
                }
            });
        }

        res.status(201).json(guest);
    } catch (error) {
        res.status(500).json({ message: 'Error creating guest', error });
    }
};

// Get All Guests
export const getGuests = async (req: Request, res: Response) => {
    try {
        const guests = await prisma.guest.findMany({
            orderBy: { createdAt: 'desc' },
            include: { documents: true }
        });
        res.json(guests);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching guests', error });
    }
};

// Get Single Guest
export const getGuestById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const guest = await prisma.guest.findUnique({
            where: { id: parseInt(id) },
            include: { documents: true, bookings: true }
        });
        if (!guest) return res.status(404).json({ message: 'Guest not found' });
        res.json(guest);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching guest', error });
    }
};

// Update Guest
export const updateGuest = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { id: _, documents, bookings, createdAt, updatedAt, ...data } = req.body;

        const guest = await prisma.guest.update({
            where: { id: parseInt(id) },
            data
        });
        res.json(guest);
    } catch (error) {
        console.error('Update Guest Error:', error);
        res.status(500).json({ message: 'Error updating guest', error });
    }
};

// Search Guests
export const searchGuests = async (req: Request, res: Response) => {
    try {
        const { query } = req.query;
        if (!query) return res.status(400).json({ message: 'Query parameter required' });

        const search = query.toString();
        const guests = await prisma.guest.findMany({
            where: {
                OR: [
                    { name: { contains: search } },
                    { phone: { contains: search } },
                    { idNumber: { contains: search } }
                ]
            },
            include: { documents: true }
        });
        res.json(guests);
    } catch (error) {
        res.status(500).json({ message: 'Error searching guests', error });
    }
};

// Upload Document
export const uploadDocument = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params; // Guest ID
        const { type } = req.body;
        const file = req.file;

        if (!file) return res.status(400).json({ message: 'No file uploaded' });

        const document = await prisma.guestDocument.create({
            data: {
                guestId: parseInt(id),
                type: type || 'ID_CARD',
                url: file.path // In prod, upload to S3/Cloudinary and store URL
            }
        });

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: 'Error uploading document', error });
    }
};
// Delete Guest
export const deleteGuest = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const guestId = parseInt(id);
        const userRole = req.user?.role;

        // Check if guest exists
        const guest = await prisma.guest.findUnique({
            where: { id: guestId },
            include: { bookings: true }
        });

        if (!guest) return res.status(404).json({ message: 'Guest not found' });

        // If NOT SuperAdmin, prevent deletion if history exists
        if (userRole !== 'SUPERADMIN' && guest.bookings.length > 0) {
            return res.status(400).json({ message: 'Cannot delete guest with existing history. Archive them instead.' });
        }

        // If SuperAdmin, perform a cascading delete
        if (userRole === 'SUPERADMIN' && guest.bookings.length > 0) {
            await prisma.$transaction(async (tx) => {
                // Find all bookings for this guest
                const guestBookings = await tx.booking.findMany({
                    where: { guestId: guestId },
                    select: { id: true, roomId: true }
                });

                const bookingIds = guestBookings.map(b => b.id);

                // 1. Delete Transactions related to these bookings
                await tx.transaction.deleteMany({
                    where: { bookingId: { in: bookingIds } }
                });

                // 2. Delete Estimate Items linked to Estimate Bills of these bookings
                // @ts-ignore
                const estimates = await tx.estimateBill.findMany({
                    where: { bookingId: { in: bookingIds } },
                    select: { id: true }
                });
                const estimateIds = estimates.map((e: any) => e.id);

                // @ts-ignore
                await tx.estimateItem.deleteMany({
                    where: { estimateBillId: { in: estimateIds } }
                });

                // 3. Delete Estimate Bills
                // @ts-ignore
                await tx.estimateBill.deleteMany({
                    where: { bookingId: { in: bookingIds } }
                });

                // 4. Update Rooms back to AVAILABLE if they were OCCUPIED by these bookings
                const roomIds = Array.from(new Set(guestBookings.map(b => b.roomId)));
                await tx.room.updateMany({
                    where: { id: { in: roomIds } },
                    data: { status: 'AVAILABLE' }
                });

                // 5. Delete Bookings
                await tx.booking.deleteMany({
                    where: { guestId: guestId }
                });

                // 6. Delete Guest Documents
                await tx.guestDocument.deleteMany({
                    where: { guestId: guestId }
                });

                // 7. Finally delete the Guest
                await tx.guest.delete({
                    where: { id: guestId }
                });
            });
        } else {
            // Case where guest has no bookings or is handled without cascade (if bookings were already gone)
            await prisma.guestDocument.deleteMany({
                where: { guestId: guestId }
            });
            await prisma.guest.delete({
                where: { id: guestId }
            });
        }

        res.json({ message: 'Guest and all related data deleted successfully' });
    } catch (error) {
        console.error('Delete Guest Error:', error);
        res.status(500).json({ message: 'Error deleting guest', error });
    }
};

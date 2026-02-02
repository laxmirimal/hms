import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client';
import prisma from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

// const prisma = new PrismaClient();

// Check-In
export const checkIn = async (req: AuthRequest, res: Response) => {
    try {
        const { guestId, roomId, checkIn, expectedCheckOut } = req.body;

        // Validate dates

        // Update room status
        await prisma.room.update({
            where: { id: roomId },
            data: { status: 'OCCUPIED' }
        });

        const booking = await prisma.booking.create({
            data: {
                guestId,
                roomId,
                checkIn: new Date(checkIn),
                expectedCheckOut: new Date(expectedCheckOut),
                status: 'CHECKED_IN',
                handledBy: req.user.id
            }
        });

        // Create Audit Log
        await prisma.auditLog.create({
            data: {
                userId: req.user.id,
                action: 'CHECK_IN',
                resource: 'Booking',
                resourceId: booking.id,
                details: `Guest ${guestId} checked in to Room ${roomId}`
            }
        });

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ message: 'Error checking in', error });
    }
};

// Check-Out & Billing
export const checkOut = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params; // Booking ID

        const booking = await prisma.booking.findUnique({
            where: { id: parseInt(id) },
            include: { room: true, transactions: true } // Include orders later
        });

        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.status === 'CHECKED_OUT') return res.status(400).json({ message: 'Already checked out' });

        const now = new Date();
        let totalAmount = booking.totalAmount;
        let lateCheckoutFee = 0;
        let isLate = false;

        // Late Checkout Logic (After 12:00 PM)
        const checkOutHour = now.getHours();
        const STANDARD_CHECKOUT_HOUR = 12;

        if (checkOutHour >= STANDARD_CHECKOUT_HOUR) {
            isLate = true;
            lateCheckoutFee = booking.room.tariff; // Charge 1 day extra
            totalAmount += lateCheckoutFee;
        }

        // Calculate days stays (simplified)
        // In real app, calculate nights * tariff

        // Update Booking
        const updatedBooking = await prisma.booking.update({
            where: { id: parseInt(id) },
            data: {
                checkOut: now,
                actualCheckOut: now,
                status: 'CHECKED_OUT',
                lateCheckout: isLate,
                lateCheckoutFee: lateCheckoutFee,
                totalAmount: totalAmount
            }
        });

        // Update Room Status
        await prisma.room.update({
            where: { id: booking.roomId },
            data: { status: 'DIRTY' } // Needs cleaning
        });

        res.json({ booking: updatedBooking, message: isLate ? 'Late checkout fee applied' : 'Checked out successfully' });

    } catch (error) {
        res.status(500).json({ message: 'Error checking out', error });
    }
};

// Get Bookings
export const getBookings = async (req: Request, res: Response) => {
    try {
        const bookings = await prisma.booking.findMany({
            include: { guest: true, room: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching bookings', error });
    }
};

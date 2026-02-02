import { Request, Response } from 'express';
import prisma from '../prisma/client';
import { AuthRequest } from '../middleware/authMiddleware';

// Get All Room Types
export const getRoomTypes = async (req: Request, res: Response) => {
    try {
        const roomTypes = await prisma.roomType.findMany({
            orderBy: { name: 'asc' },
            include: {
                _count: {
                    select: { rooms: true }
                }
            }
        });
        res.json(roomTypes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room types', error });
    }
};

// Get Single Room Type
export const getRoomTypeById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const roomType = await prisma.roomType.findUnique({
            where: { id: parseInt(id) },
            include: {
                rooms: true,
                _count: {
                    select: { rooms: true }
                }
            }
        });

        if (!roomType) {
            return res.status(404).json({ message: 'Room type not found' });
        }

        res.json(roomType);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room type', error });
    }
};

// Create Room Type
export const createRoomType = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description, basePrice } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Room type name is required' });
        }

        const roomType = await prisma.roomType.create({
            data: {
                name,
                description,
                basePrice: basePrice ? parseFloat(basePrice) : null
            }
        });

        res.status(201).json(roomType);
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'Room type with this name already exists' });
        }
        res.status(500).json({ message: 'Error creating room type', error });
    }
};

// Update Room Type
export const updateRoomType = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description, basePrice } = req.body;

        const roomType = await prisma.roomType.update({
            where: { id: parseInt(id) },
            data: {
                name,
                description,
                basePrice: basePrice ? parseFloat(basePrice) : null
            }
        });

        res.json(roomType);
    } catch (error: any) {
        if (error.code === 'P2002') {
            return res.status(400).json({ message: 'Room type with this name already exists' });
        }
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Room type not found' });
        }
        res.status(500).json({ message: 'Error updating room type', error });
    }
};

// Delete Room Type
export const deleteRoomType = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        // Check if any rooms are using this type
        const roomCount = await prisma.room.count({
            where: { roomTypeId: parseInt(id) }
        });

        if (roomCount > 0) {
            return res.status(400).json({
                message: `Cannot delete room type. ${roomCount} room(s) are using this type.`,
                roomCount
            });
        }

        await prisma.roomType.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Room type deleted successfully' });
    } catch (error: any) {
        if (error.code === 'P2025') {
            return res.status(404).json({ message: 'Room type not found' });
        }
        res.status(500).json({ message: 'Error deleting room type', error });
    }
};

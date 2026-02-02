import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma/client';
import { ROLES, VALID_ROLES } from '../config/roles';

// const prisma = new PrismaClient(); // Removed local instance
const JWT_SECRET = process.env.JWT_SECRET || 'secret';


export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, name, role } = req.body;

        if (role && !VALID_ROLES.includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: role || 'WAITER', // Default role
            },
        });

        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find user with permissions
        const user = await prisma.user.findUnique({
            where: { email },
            include: { permissions: true } // Include permissions relation
        });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate Token
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                permissions: user.permissions // Send permissions to client
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

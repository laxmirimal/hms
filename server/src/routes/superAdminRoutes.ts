import express from 'express';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import prisma from '../prisma/client';

const router = express.Router();

// Middleware to ensure only SuperAdmin can access these routes
router.use(authenticateToken, authorizeRole(['SUPERADMIN']));

// Create new staff/user
router.post('/users', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if user already exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }

        // Hash password
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);

        // Fetch default permissions for the role (optional, but good practice)
        // For now, we start with no permissions, or we could copy from a 'template' user.
        // Let's just create the user.

        // Create user
        const newUser = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                permissions: true
            }
        });

        res.status(201).json(newUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

// Get Dashboard Stats
router.get('/stats/dashboard', async (req, res) => {
    try {
        const [
            partyCount,
            totalRooms,
            occupiedRooms,
            availableRooms,
            staffCount,
            totalInventoryBills,
            recentActivities
        ] = await Promise.all([
            prisma.party.count(),
            prisma.room.count(),
            prisma.room.count({ where: { status: 'OCCUPIED' } }),
            prisma.room.count({ where: { status: 'AVAILABLE' } }),
            prisma.user.count(),
            prisma.purchaseBill.count(),
            prisma.auditLog.findMany({
                take: 10,
                orderBy: { timestamp: 'desc' },
                include: { user: { select: { name: true } } }
            })
        ]);

        res.json({
            partyCount,
            roomStats: {
                total: totalRooms,
                occupied: occupiedRooms,
                available: availableRooms
            },
            staffCount,
            inventoryStats: {
                totalBills: totalInventoryBills
            },
            recentActivities
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

// Bulk Update Permissions by Role
router.post('/permissions/bulk-update', async (req, res) => {
    const { role, permissionIds } = req.body;

    if (!role || !Array.isArray(permissionIds)) {
        return res.status(400).json({ error: 'Role and permissionIds array are required' });
    }

    try {
        // 1. Find all users with this role
        const users = await prisma.user.findMany({
            where: { role: role },
            select: { id: true }
        });

        const userIds = users.map(u => u.id);

        if (userIds.length === 0) {
            return res.status(200).json({ message: 'No users found with this role to update.' });
        }

        // 2. We need to update permissions for EACH user.
        // Prisma doesn't support "updateMany" for many-to-many relations directly in one query easily 
        // without looping or raw SQL for exact replacements.
        // Best approach for safety: Transaction with loop.

        await prisma.$transaction(async (tx) => {
            for (const userId of userIds) {
                await tx.user.update({
                    where: { id: userId },
                    data: {
                        permissions: {
                            set: permissionIds.map((id: number) => ({ id }))
                        }
                    }
                });
            }
        });

        res.json({ message: `Permissions updated for ${userIds.length} users with role ${role}` });

    } catch (error) {
        console.error('Bulk update error:', error);
        res.status(500).json({ error: 'Failed to update permissions' });
    }
});

// Get all users
router.get('/users', async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                permissions: true,
            },
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get all available permissions (List of permission codes)
// You might want to seed these or just return them if they are static constants in code, 
// but since we have a table, let's fetch them.
router.get('/permissions', async (req, res) => {
    try {
        const permissions = await prisma.permission.findMany();
        res.json(permissions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch permissions' });
    }
});

// Update User Role and Permissions
router.put('/users/:id/permissions', async (req, res) => {
    const { id } = req.params;
    const { role, permissionIds } = req.body; // Expecting role and array of permission IDs

    try {
        // 1. Update Role
        // 2. Update Permissions (set relation)

        // We use a transaction or just update. 
        // Ideally we want to set the permissions list exactly to what is sent (replace existing).

        const validPermissions = await prisma.permission.findMany({
            where: { id: { in: permissionIds } }
        });

        if (validPermissions.length !== permissionIds.length) {
            return res.status(400).json({ error: 'Invalid permission IDs provided' });
        }

        const updatedUser = await prisma.user.update({
            where: { id: Number(id) },
            data: {
                role,
                permissions: {
                    set: permissionIds.map((pid: number) => ({ id: pid })), // 'set' replaces all existing relations
                },
            },
            include: { permissions: true }
        });

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update user permissions' });
    }
});

export default router;

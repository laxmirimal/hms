import { Response, NextFunction } from 'express';
import { AuthRequest } from './authMiddleware';
import prisma from '../prisma/client'; // Adjust path as needed

// Extend AuthRequest if not already exported properly
// interface AuthRequest extends Request {
//   user?: {
//     id: number;
//     role: string;
//   }
// }

export const checkPermission = (requiredPermission: string) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        try {
            const userId = req.user?.id;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: { permissions: true },
            });

            if (!user) {
                return res.status(401).json({ error: 'User not found' });
            }

            // Superadmin has all permissions
            if (user.role === 'SUPERADMIN') {
                return next();
            }

            const hasPermission = user.permissions.some(p => p.code === requiredPermission);
            if (!hasPermission) {
                return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
            }

            next();
        } catch (error) {
            console.error('Permission check error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    };
};

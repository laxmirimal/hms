import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.header('Authorization')?.split(' ')[1]; // Bearer TOKEN

    if (!token) return res.status(401).json({ message: 'Access Denied' });

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ message: 'Invalid Token' });
    }
};

export const authorizeRole = (roles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        console.log('Authorization Check:', {
            userRole: req.user?.role,
            allowedRoles: roles,
            matches: req.user && roles.includes(req.user.role)
        });

        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Insufficient Permissions',
                userRole: req.user?.role,
                requiredRoles: roles
            });
        }
        next();
    };
};

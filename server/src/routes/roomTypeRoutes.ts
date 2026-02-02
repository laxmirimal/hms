import express from 'express';
import {
    getRoomTypes,
    getRoomTypeById,
    createRoomType,
    updateRoomType,
    deleteRoomType
} from '../controllers/roomTypeController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import { ROLES } from '../config/roles';

const router = express.Router();

// Room Type Routes
router.get('/', authenticateToken, getRoomTypes);
router.get('/:id', authenticateToken, getRoomTypeById);
router.post('/', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN]), createRoomType);
router.put('/:id', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN]), updateRoomType);
router.delete('/:id', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN]), deleteRoomType);

export default router;

import express from 'express';
import { checkIn, checkOut, getBookings } from '../controllers/bookingController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import { ROLES } from '../config/roles';

const router = express.Router();

router.get('/', authenticateToken, authorizeRole([ROLES.ADMIN, ROLES.SUB_ADMIN_MANAGER, ROLES.RECEPTIONIST]), getBookings);
router.post('/check-in', authenticateToken, authorizeRole([ROLES.ADMIN, ROLES.RECEPTIONIST]), checkIn);
router.post('/:id/check-out', authenticateToken, authorizeRole([ROLES.ADMIN, ROLES.RECEPTIONIST]), checkOut);

export default router;

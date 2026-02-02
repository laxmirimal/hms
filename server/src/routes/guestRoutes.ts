import express from 'express';
import multer from 'multer';
import path from 'path';
import {
    createGuest,
    getGuests,
    getGuestById,
    updateGuest,
    searchGuests,
    uploadDocument,
    deleteGuest
} from '../controllers/guestController';
import { authenticateToken, authorizeRole } from '../middleware/authMiddleware';
import { ROLES } from '../config/roles';

const router = express.Router();

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Ensure this directory exists
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only .png, .jpg, .jpeg and .pdf format allowed!'));
    }
});

// Guest Routes
router.get('/', authenticateToken, getGuests);
router.get('/search', authenticateToken, searchGuests);
router.get('/:id', authenticateToken, getGuestById);
router.post('/', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST]), createGuest);
router.put('/:id', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST]), updateGuest);
router.post('/:id/documents', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST]), upload.single('document'), uploadDocument);
router.delete('/:id', authenticateToken, authorizeRole([ROLES.SUPERADMIN, ROLES.ADMIN, ROLES.RECEPTIONIST]), deleteGuest);

export default router;

import express from 'express';
import { register, login } from '../controllers/authController';
import prisma from '../prisma/client';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/waiters/public', async (req, res) => {
    try {
        const waiters = await prisma.user.findMany({
            where: { role: 'WAITER' },
            select: { id: true, name: true }
        });
        res.json(waiters);
    } catch (error) {
        res.status(500).json({ error: 'Failed' });
    }
});

export default router;

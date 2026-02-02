import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * ✅ Allow requests from ANY origin (development only)
 */
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Routes
import authRoutes from './routes/authRoutes';
import guestRoutes from './routes/guestRoutes';
import bookingRoutes from './routes/bookingRoutes';
import superAdminRoutes from './routes/superAdminRoutes';
import receptionRoutes from './routes/receptionRoutes';
import roomRoutes from './routes/roomRoutes';
import roomTypeRoutes from './routes/roomTypeRoutes';
import reportRoutes from './routes/reportRoutes';
import menuRoutes from './routes/menuRoutes';
import tableRoutes from './routes/tableRoutes';
import orderRoutes from './routes/orderRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/reception', receptionRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/room-types', roomTypeRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/orders', orderRoutes);

/**
 * Health check
 */
app.get('/', (req: Request, res: Response) => {
    res.send('Hotel Management System API is running');
});

/**
 * ✅ VERY IMPORTANT: bind to 0.0.0.0
 * This allows access from ANY network
 */
app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
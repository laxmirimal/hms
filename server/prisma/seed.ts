import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('admin123', 10);

    const admin = await prisma.user.upsert({
        where: { email: 'admin@hotel.com' },
        update: {},
        create: {
            email: 'admin@hotel.com',
            name: 'Super Admin',
            password,
            role: 'SUPERADMIN',
        },
    });


    // ... admin creation ...
    console.log({ admin });

    // Seed Permissions
    const permissions = [
        // User Management
        { code: 'CREATE_USER', description: 'Can create new users' },
        { code: 'READ_USER', description: 'Can view user list' },
        { code: 'UPDATE_USER', description: 'Can update user details' },
        { code: 'DELETE_USER', description: 'Can delete users' },

        // Room Management
        { code: 'CREATE_ROOM', description: 'Can add new rooms' },
        { code: 'VIEW_ROOMS', description: 'Can view room status' },
        { code: 'UPDATE_ROOM', description: 'Can update room details' },
        { code: 'DELETE_ROOM', description: 'Can remove rooms' },

        // Inventory Management
        { code: 'MANAGE_INVENTORY', description: 'Full access to inventory' },
        { code: 'VIEW_INVENTORY', description: 'View only access to inventory' },

        // Reports
        { code: 'VIEW_REPORTS', description: 'Can access financial reports' },

        // Settings
        { code: 'MANAGE_SETTINGS', description: 'Can change system settings' },

        // Front Desk / Reception
        { code: 'CHECK_IN', description: 'Can check guests in' },
        { code: 'CHECK_OUT', description: 'Can check guests out' },
        { code: 'CREATE_BOOKING', description: 'Can make reservations' },

        // Order / Restaurant
        { code: 'TAKE_ORDER', description: 'Can take food orders' },
        { code: 'MANAGE_MENU', description: 'Can update menu items' },
    ];

    console.log('Seeding permissions...');
    for (const perm of permissions) {
        await prisma.permission.upsert({
            where: { code: perm.code },
            update: { description: perm.description },
            create: perm,
        });
    }
    console.log('Permissions seeded.');

    // Seed Room Types
    const roomTypes = [
        { name: 'Single', description: 'Single occupancy room', basePrice: 1500 },
        { name: 'Double', description: 'Double occupancy room', basePrice: 2500 },
        { name: 'Suite', description: 'Luxury suite with living area', basePrice: 5000 },
        { name: 'Deluxe', description: 'Premium deluxe room', basePrice: 3500 },
    ];

    console.log('Seeding room types...');
    for (const roomType of roomTypes) {
        await prisma.roomType.upsert({
            where: { name: roomType.name },
            update: { description: roomType.description, basePrice: roomType.basePrice },
            create: roomType,
        });
    }
    console.log('Room types seeded.');
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });

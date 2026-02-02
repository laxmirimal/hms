import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateAdmin() {
    const updated = await prisma.user.update({
        where: { email: 'admin@hotel.com' },
        data: { role: 'SUPERADMIN' }
    });
    console.log('Updated user:', updated);
}

updateAdmin()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });

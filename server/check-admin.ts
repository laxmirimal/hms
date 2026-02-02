
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const admin = await prisma.user.findUnique({
        where: { email: 'admin@hotel.com' },
    });

    if (admin) {
        console.log('Admin user found:', admin.email);
        console.log('Role:', admin.role);
        console.log('Password hash present:', !!admin.password);
    } else {
        console.log('Admin user NOT found.');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

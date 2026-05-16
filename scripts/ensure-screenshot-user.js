/* eslint-disable @typescript-eslint/no-var-requires */
/**
 * Upserts a verified user for storefront screenshot automation.
 */
const argon2 = require('argon2');
const { PrismaClient } = require('@prisma/client');

const email =
    process.env.SHOT_EMAIL || 'screenshots.local@example.com';
const password =
    process.env.SHOT_PASSWORD || 'Screenshots-verify-Local-42!';
const name = process.env.SHOT_NAME || 'Screenshot User';

(async () => {
    const prisma = new PrismaClient();
    try {
        const hashedPassword = await argon2.hash(password);
        await prisma.user.upsert({
            where: { email },
            update: {
                password: hashedPassword,
                name,
                isVerfied: true,
            },
            create: {
                email,
                name,
                password: hashedPassword,
                isVerfied: true,
            },
        });
        console.log('[ensure-screenshot-user] Ready:', email);
    } finally {
        await prisma.$disconnect();
    }
})().catch((e) => {
    console.error(e);
    process.exit(1);
});

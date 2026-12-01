import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const users = [
  { name: 'Mamy', email: 'mamy@example.test' },
  { name: 'Toky', email: 'toky@example.test' },
  { name: 'Julien', email: 'julien@example.test' },
  { name: 'Sarah', email: 'sarah@example.test' },
];

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

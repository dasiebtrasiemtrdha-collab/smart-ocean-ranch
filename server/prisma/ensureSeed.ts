import { PrismaClient } from '@prisma/client';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const prisma = new PrismaClient();

async function main() {
  const areaCount = await prisma.area.count();
  await prisma.$disconnect();

  if (areaCount > 0) {
    console.log(`Database already has ${areaCount} areas. Seed skipped.`);
    return;
  }

  console.log('Database is empty. Running initial seed...');
  const seedPath = fileURLToPath(new URL('./seed.js', import.meta.url));
  const result = spawnSync(process.execPath, [seedPath], {
    stdio: 'inherit',
    env: process.env
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});

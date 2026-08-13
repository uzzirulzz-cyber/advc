// Quick DB connection check + table listing
import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  try {
    const tables = await prisma.$queryRawUnsafe<{ tablename: string }[]>(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
    `);
    console.log("✅ Connected to Neon Postgres successfully.");
    console.log(`📋 Tables created (${tables.length}):`);
    tables.forEach((t) => console.log(`   - ${t.tablename}`));

    const userCount = await prisma.user.count();
    console.log(`\n👤 Users in DB: ${userCount}`);
  } catch (e) {
    console.error("❌ Error:", e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

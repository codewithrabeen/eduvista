
import "dotenv/config";
import { prisma } from "./prisma";

async function testDatabase() {
  try {
    await prisma.$connect();

    const schoolCount = await prisma.school.count();

    console.log("Database connected successfully!");
    console.log("Total schools:", schoolCount);
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();

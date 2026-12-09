import "dotenv/config";
import argon2 from "argon2";
import { PrismaClient, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "System Administrator";
  if (!email || !password || password.length < 14) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 14 characters) before seeding.");
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, role: UserRole.DIRECTOR, isActive: true },
    create: { email, name, passwordHash, role: UserRole.DIRECTOR, isActive: true }
  });
  console.log(`Administrator account ready: ${user.email}`);
}

main().finally(async () => prisma.$disconnect());

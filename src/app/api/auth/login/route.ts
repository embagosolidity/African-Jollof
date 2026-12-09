import { NextResponse } from "next/server";
import argon2 from "argon2";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });

  // Keep the response identical for unknown, disabled, and incorrect-password accounts.
  if (!user || !user.isActive || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  await createSession(user.id);
  await prisma.auditLog.create({
    data: { actorId: user.id, action: "AUTH_LOGIN", details: { method: "password" } }
  });

  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
}

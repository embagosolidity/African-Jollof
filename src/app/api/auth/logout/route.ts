import { NextResponse } from "next/server";
import { destroyCurrentSession, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  const user = await getCurrentUser();
  await destroyCurrentSession();
  if (user) {
    await prisma.auditLog.create({
      data: { actorId: user.id, action: "AUTH_LOGOUT" }
    });
  }
  return NextResponse.json({ ok: true });
}

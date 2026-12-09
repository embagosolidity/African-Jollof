import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createVehicleSchema = z.object({
  registration: z.string().trim().min(2).max(30),
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80),
  year: z.number().int().min(1950).max(2100).optional(),
  notes: z.string().trim().max(1000).optional()
});

const managers = [UserRole.DIRECTOR, UserRole.GENERAL_MANAGER];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ vehicles });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!managers.includes(user.role)) {
    return NextResponse.json({ error: "You do not have permission to add vehicles." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createVehicleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Vehicle details are invalid." }, { status: 400 });
  }

  try {
    const vehicle = await prisma.vehicle.create({ data: parsed.data });
    await prisma.auditLog.create({
      data: { actorId: user.id, action: "FLEET_VEHICLE_CREATED", details: { vehicleId: vehicle.id } }
    });
    return NextResponse.json({ vehicle }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create vehicle. Check for a duplicate registration." }, { status: 409 });
  }
}

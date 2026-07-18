import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const logSchema = z.object({
  userId: z.string(),
  workoutPlanId: z.string(),
  durationMins: z.number().min(1),
  notes: z.string().optional(),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    const logs = await prisma.workoutLog.findMany({
      where: { userId },
      orderBy: { loggedAt: "desc" },
      take: 20, // Return last 20 workouts for charts
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error("Error retrieving workout logs:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = logSchema.parse(body);

    const log = await prisma.workoutLog.create({
      data: {
        userId: validated.userId,
        workoutPlanId: validated.workoutPlanId,
        durationMins: validated.durationMins,
        notes: validated.notes,
      },
    });

    return NextResponse.json(log);
  } catch (error) {
    console.error("Error creating workout log:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    const activePlan = await prisma.workoutPlan.findFirst({
      where: { 
        userId: userId,
        isActive: true,
      },
      include: {
        days: {
          include: {
            exercises: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!activePlan) {
      return NextResponse.json({ message: "No active plan found" }, { status: 404 });
    }

    return NextResponse.json(activePlan);
  } catch (error) {
    console.error("Error retrieving active workout plan:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const profileSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  fullName: z.string().nullable().optional(),
  fitnessLevel: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  fitnessGoal: z.enum(["LOSE_WEIGHT", "BUILD_MUSCLE", "GET_FIT", "IMPROVE_ENDURANCE"]),
  equipment: z.array(z.string()),
  injuries: z.array(z.string()),
  preferredDays: z.number().min(1).max(7),
});

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
  }

  try {
    const profile = await prisma.userProfile.findUnique({
      where: { id: userId },
    });

    if (!profile) {
      return NextResponse.json({ message: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error retrieving user profile:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = profileSchema.parse(body);

    const profile = await prisma.userProfile.upsert({
      where: { id: validated.id },
      update: {
        email: validated.email,
        fullName: validated.fullName,
        fitnessLevel: validated.fitnessLevel,
        fitnessGoal: validated.fitnessGoal,
        equipment: validated.equipment,
        injuries: validated.injuries,
        preferredDays: validated.preferredDays,
      },
      create: {
        id: validated.id,
        email: validated.email,
        fullName: validated.fullName,
        fitnessLevel: validated.fitnessLevel,
        fitnessGoal: validated.fitnessGoal,
        equipment: validated.equipment,
        injuries: validated.injuries,
        preferredDays: validated.preferredDays,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("Error saving user profile:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation error", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

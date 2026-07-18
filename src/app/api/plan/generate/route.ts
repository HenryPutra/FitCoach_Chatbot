import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { geminiModel } from "@/lib/gemini";

// Helper: Generates realistic mock plans if Gemini is not configured or fails
function generateMockWorkoutPlan(profile: any) {
  const goalTitle = profile.fitnessGoal.replace("_", " ");
  const levelTitle = profile.fitnessLevel;
  
  let days: any[] = [];
  
  if (profile.preferredDays === 3) {
    days = [
      {
        dayName: "Day 1: Upper Body Push",
        exercises: [
          {
            name: profile.equipment.includes("DUMBBELLS") ? "Dumbbell Chest Press" : "Bodyweight Push-Ups",
            sets: 4,
            reps: profile.fitnessLevel === "BEGINNER" ? "10" : "8-12",
            restSeconds: 90,
            targetMuscle: "Chest",
            instructions: "Focus on controlled lowering. Keep elbows at a 45-degree angle.",
          },
          {
            name: profile.equipment.includes("BARBELL") ? "Overhead Barbell Press" : profile.equipment.includes("DUMBBELLS") ? "Seated Dumbbell Shoulder Press" : "Pike Push-Ups",
            sets: 3,
            reps: "8-10",
            restSeconds: 90,
            targetMuscle: "Shoulders",
            instructions: "Keep your core braced and press the weight straight up overhead.",
          },
          {
            name: profile.equipment.includes("GYM_MACHINES") ? "Cable Tricep Pushdowns" : "Tricep Chair Dips",
            sets: 3,
            reps: "12-15",
            restSeconds: 60,
            targetMuscle: "Triceps",
            instructions: "Keep elbows pinned to your sides. Squeeze at the bottom contraction.",
          }
        ]
      },
      {
        dayName: "Day 2: Upper Body Pull",
        exercises: [
          {
            name: profile.equipment.includes("GYM_MACHINES") ? "Lat Pulldown" : "Pull-Ups / Inverted Rows",
            sets: 4,
            reps: "8-12",
            restSeconds: 90,
            targetMuscle: "Back",
            instructions: "Pull with your elbows. Focus on drawing shoulder blades down and back.",
          },
          {
            name: profile.equipment.includes("DUMBBELLS") ? "Single-Arm Dumbbell Rows" : "Bed-Sheet / Table Rows",
            sets: 3,
            reps: "10-12",
            restSeconds: 75,
            targetMuscle: "Back",
            instructions: "Pull dumbbells toward your hip. Keep your back parallel to the ground.",
          },
          {
            name: profile.equipment.includes("DUMBBELLS") ? "Dumbbell Bicep Curls" : "Bicep Chin-Ups",
            sets: 3,
            reps: "12",
            restSeconds: 60,
            targetMuscle: "Biceps",
            instructions: "Avoid swinging your back. Keep movement isolated in your arms.",
          }
        ]
      },
      {
        dayName: "Day 3: Lower Body & Core",
        exercises: [
          {
            name: profile.injuries.includes("KNEE_PAIN") 
              ? (profile.equipment.includes("DUMBBELLS") ? "Dumbbell Romanian Deadlifts" : "Glute Bridges")
              : (profile.equipment.includes("BARBELL") ? "Barbell Back Squats" : "Bodyweight Bulgarian Split Squats"),
            sets: 4,
            reps: "10-12",
            restSeconds: 120,
            targetMuscle: "Quads & Glutes",
            instructions: profile.injuries.includes("KNEE_PAIN") 
              ? "Hinge at the hips, keeping back flat. Excellent lower-back and glute loader." 
              : "Lower until thighs are parallel to the ground. Maintain an upright chest.",
          },
          {
            name: "Lying Core Twists",
            sets: 3,
            reps: "20 seconds",
            restSeconds: 60,
            targetMuscle: "Abs",
            instructions: "Engage your obliques. Keep shoulders pinned on floor.",
          }
        ]
      }
    ];
  } else {
    // Default to generic multi-day split
    const daysCount = profile.preferredDays;
    for (let i = 1; i <= daysCount; i++) {
      days.push({
        dayName: `Day ${i}: Full Body Conditioning`,
        exercises: [
          {
            name: profile.equipment.includes("DUMBBELLS") ? "Goblet Squats" : "Bodyweight squats",
            sets: 3,
            reps: "12-15",
            restSeconds: 60,
            targetMuscle: "Quads",
            instructions: "Keep weight centered in your heels and chest proud.",
          },
          {
            name: "Push-Ups (Max Reps)",
            sets: 3,
            reps: "AMRAP",
            restSeconds: 60,
            targetMuscle: "Chest",
            instructions: "Keep straight torso. Lower until chest nearly touches the floor.",
          },
          {
            name: "Plank Hold",
            sets: 3,
            reps: "30-60 secs",
            restSeconds: 45,
            targetMuscle: "Core",
            instructions: "Keep body in straight line. Squeeze glutes and abdominals.",
          }
        ]
      });
    }
  }

  return {
    name: `${profile.preferredDays}-Day AI Custom ${goalTitle} (${levelTitle})`,
    description: `A custom generated routine designed by FitCoach AI matching available equipment: ${profile.equipment.join(", ")}. Designed with considerations for physical constraints: ${profile.injuries.length > 0 ? profile.injuries.join(", ") : "None"}.`,
    days,
  };
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing userId parameter" }, { status: 400 });
    }

    // 1. Fetch user profile
    const profile = await prisma.userProfile.findUnique({
      where: { id: userId },
    });

    if (!profile) {
      return NextResponse.json({ error: "User profile not found. Please complete onboarding." }, { status: 404 });
    }

    let planData: any = null;

    // 2. Try to invoke Gemini Flash AI model
    if (geminiModel) {
      try {
        const prompt = `
          You are an elite, highly experienced fitness coach, physical therapist, and software developer.
          Design a highly personalized, structured weekly workout plan split for the following user:
          - Athlete Name: ${profile.fullName || "Athlete"}
          - Experience Level: ${profile.fitnessLevel} (BEGINNER: low volume, simple movements; INTERMEDIATE: standard volume; ADVANCED: high intensity, advanced volume splits)
          - Training Goal: ${profile.fitnessGoal} (BUILD_MUSCLE: hypertrophy-focused, LOSE_WEIGHT: high metabolic cost, cardio strength, GET_FIT: tone/functional, IMPROVE_ENDURANCE: conditioning/circuits)
          - Available Equipment: ${profile.equipment.join(", ")} (DO NOT prescribe exercises requiring equipment NOT on this list)
          - Injuries / Constraints: ${profile.injuries.join(", ")} (VERY IMPORTANT: Avoid exercises that stress these areas, provide safe alternatives. For knee pain, avoid deep high-impact squats, prioritize hips/glutes. For back pain, avoid heavy axial loading like overhead presses or conventional deadlifts, use chest-supported variations)
          - Weekly Frequency: ${profile.preferredDays} days per week

          Create a routine matching this frequency. For each day, prescribe 4 to 6 specific, practical exercises.

          You MUST return your answer as a raw JSON object ONLY. Do not wrap it in markdown block, backticks, or comments.
          The output must match this exact TypeScript interface:
          {
            "name": string; // A concise and premium title, e.g. "Hypertrophy Push-Pull-Legs Split"
            "description": string; // A detailed overview of how the athlete should approach the plan, warming up, progressive overload, and injury management tips
            "days": {
              "dayName": string; // e.g. "Day 1: Upper Body Push"
              "exercises": {
                "name": string; // exercise name
                "sets": number;
                "reps": string; // e.g. "8-12", "12-15", or "AMRAP"
                "restSeconds": number; // Rest between sets, e.g. 60, 90, 120
                "targetMuscle": string; // e.g. "Chest", "Quads", "Hamstrings"
                "instructions": string; // detailed form execution tips
              }[];
            }[];
          }
        `;

        const result = await geminiModel.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2, // Low temperature for high format compliance
          },
        });

        const text = result.response.text();
        planData = JSON.parse(text);
      } catch (aiError) {
        console.error("Gemini AI planning generation failed. Falling back to engine...", aiError);
        planData = generateMockWorkoutPlan(profile);
      }
    } else {
      console.warn("Gemini Client not initialized. Running mock fallback planner...");
      planData = generateMockWorkoutPlan(profile);
    }

    if (!planData || !planData.days) {
      throw new Error("Failed to format workout plan data.");
    }

    // 3. Save to database in a transaction
    const dbResult = await prisma.$transaction(async (tx) => {
      // Deactivate current active plans
      await tx.workoutPlan.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false },
      });

      // Create new plan
      const plan = await tx.workoutPlan.create({
        data: {
          userId,
          name: planData.name,
          description: planData.description,
          isActive: true,
          days: {
            create: planData.days.map((day: any) => ({
              dayName: day.dayName,
              exercises: {
                create: day.exercises.map((ex: any) => ({
                  name: ex.name,
                  sets: Number(ex.sets) || 3,
                  reps: String(ex.reps) || "10",
                  restSeconds: Number(ex.restSeconds) || 60,
                  targetMuscle: ex.targetMuscle || "Full Body",
                  instructions: ex.instructions || "",
                })),
              },
            })),
          },
        },
        include: {
          days: {
            include: {
              exercises: true,
            },
          },
        },
      });

      return plan;
    });

    return NextResponse.json(dbResult);
  } catch (error: any) {
    console.error("Endpoint workout plan generation error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import { 
  Dumbbell, Play, Pause, RotateCcw, Check, CheckCircle2, 
  ChevronRight, Clock, AlertTriangle, ArrowLeft, Loader2, Sparkles 
} from "lucide-react";

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
  targetMuscle: string;
  instructions: string | null;
}

interface WorkoutDay {
  id: string;
  dayName: string;
  exercises: Exercise[];
}

interface WorkoutPlan {
  id: string;
  name: string;
  days: WorkoutDay[];
}

function WorkoutPlayerContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  
  // Parse dayIndex from URL parameters
  const dayIndexStr = searchParams.get("dayIndex") || "0";
  const dayIndex = parseInt(dayIndexStr, 10);

  // Active workout time tracking
  const [workoutDuration, setWorkoutDuration] = useState(0);
  const [isWorkoutPaused, setIsWorkoutPaused] = useState(false);
  
  // Checkboxes for sets tracker
  // Map key: "exerciseId-setIndex" -> boolean (checked state)
  const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});

  // Rest Timer State
  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(0);
  const [isRestActive, setIsRestActive] = useState(false);
  const [lastCompletedExerciseName, setLastCompletedExerciseName] = useState("");

  // Workout Complete Dialog State
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [workoutNotes, setWorkoutNotes] = useState("");

  // Fetch active plan
  const { data: activePlan, isLoading } = useQuery<WorkoutPlan>({
    queryKey: ["activePlan", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("No user id");
      const res = await fetch(`/api/plan/active?userId=${user.id}`);
      if (!res.ok) throw new Error("Failed to fetch active plan");
      return res.json();
    },
    enabled: !!user,
  });

  const activeDay = activePlan?.days?.[dayIndex];

  // Increment workout elapsed time every second
  useEffect(() => {
    let interval: any = null;
    if (!isWorkoutPaused && !isCompleteDialogOpen) {
      interval = setInterval(() => {
        setWorkoutDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutPaused, isCompleteDialogOpen]);

  // Handle rest timer countdown
  useEffect(() => {
    let interval: any = null;
    if (isRestActive && restRemaining > 0) {
      interval = setInterval(() => {
        setRestRemaining((prev) => prev - 1);
      }, 1000);
    } else if (restRemaining === 0 && isRestActive) {
      setIsRestActive(false);
    }
    return () => clearInterval(interval);
  }, [isRestActive, restRemaining]);

  // Log completion mutation
  const logMutation = useMutation({
    mutationFn: async (payload: { userId: string; workoutPlanId: string; durationMins: number; notes: string }) => {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save log");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workoutLogs", user?.id] });
      router.push("/dashboard");
    },
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background-base">
        <Loader2 className="h-10 w-10 text-primary-orange animate-spin" />
        <p className="mt-4 text-zinc-400 text-sm font-medium font-mono">Retrieving training protocol...</p>
      </div>
    );
  }

  if (!activePlan || !activeDay) {
    return (
      <div className="flex-1 flex flex-col bg-background-base">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto flex flex-col items-center justify-center text-center p-6 space-y-6">
          <AlertTriangle className="h-12 w-12 text-amber-400" />
          <h2 className="text-xl font-bold font-outfit text-white">Day Not Found</h2>
          <p className="text-xs text-zinc-400">We could not load the requested training day split. Please check your dashboard.</p>
          <Link href="/dashboard" className="px-5 py-2.5 glass-btn-primary text-xs">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const handleToggleSet = (exerciseId: string, setIndex: number, restSeconds: number, exerciseName: string) => {
    const key = `${exerciseId}-${setIndex}`;
    const wasChecked = !!completedSets[key];

    setCompletedSets((prev) => ({
      ...prev,
      [key]: !wasChecked,
    }));

    // Trigger rest timer only when checking off a set (not unchecking)
    if (!wasChecked) {
      setLastCompletedExerciseName(exerciseName);
      setRestTotal(restSeconds);
      setRestRemaining(restSeconds);
      setIsRestActive(true);
    }
  };

  const handleFinishWorkout = () => {
    setIsCompleteDialogOpen(true);
  };

  const submitWorkoutLog = () => {
    if (!user || !activePlan) return;
    const durationMins = Math.max(1, Math.round(workoutDuration / 60));
    
    logMutation.mutate({
      userId: user.id,
      workoutPlanId: activePlan.id,
      durationMins,
      notes: workoutNotes || `Completed ${activeDay.dayName}.`,
    });
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex-1 flex flex-col bg-background-base pb-24">
      <Navbar />

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 space-y-6 z-10">
        
        {/* Navigation back and active timer */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <Link 
            href="/dashboard" 
            className="flex items-center space-x-2 text-zinc-400 hover:text-white transition-colors text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quit Workout</span>
          </Link>

          <div className="flex items-center space-x-4 bg-white/2 border border-white/5 px-4 py-1.5 rounded-full backdrop-blur-md">
            <div className="flex items-center space-x-1.5 text-zinc-300 font-mono text-xs">
              <Clock className="h-3.5 w-3.5 text-primary-orange animate-pulse" />
              <span>{formatTimer(workoutDuration)}</span>
            </div>
            
            <button
              onClick={() => setIsWorkoutPaused(!isWorkoutPaused)}
              className="text-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              {isWorkoutPaused ? <Play className="h-3 w-3 fill-current" /> : <Pause className="h-3 w-3 fill-current" />}
            </button>
          </div>
        </div>

        {/* Day Header */}
        <div className="space-y-1">
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">
            Active Playing Split
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-outfit text-white">
            {activeDay.dayName}
          </h1>
        </div>

        {/* Exercise Cards */}
        <div className="space-y-5">
          {activeDay.exercises.map((ex, exIdx) => (
            <div 
              key={ex.id} 
              className="glass-panel rounded-2xl p-5 border border-white/5 relative overflow-hidden bg-black/25 space-y-4"
            >
              {/* Card Accent Top Bar */}
              <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent-lime/20 to-transparent" />
              
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold font-outfit text-white">
                    {exIdx + 1}. {ex.name}
                  </h3>
                  <span className="inline-block text-[9px] bg-white/5 border border-white/8 text-accent-lime px-2 py-0.5 rounded-full font-semibold font-mono">
                    {ex.targetMuscle}
                  </span>
                </div>
                
                <div className="text-right">
                  <span className="text-2xs font-mono text-zinc-500">
                    Rest: {ex.restSeconds}s
                  </span>
                </div>
              </div>

              {ex.instructions && (
                <p className="text-[10px] leading-relaxed text-zinc-400 bg-white/2 border border-white/3 p-3 rounded-xl">
                  {ex.instructions}
                </p>
              )}

              {/* Set Checkboxes Grid */}
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 pt-2 border-t border-white/4">
                {Array.from({ length: ex.sets }).map((_, setIdx) => {
                  const setKey = `${ex.id}-${setIdx}`;
                  const isChecked = !!completedSets[setKey];
                  return (
                    <button
                      key={setIdx}
                      type="button"
                      onClick={() => handleToggleSet(ex.id, setIdx, ex.restSeconds, ex.name)}
                      className={`py-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                        isChecked
                          ? "border-primary-orange bg-primary-orange/10 text-white"
                          : "border-white/5 bg-zinc-950/40 text-zinc-500 hover:text-zinc-300 hover:border-white/10"
                      }`}
                    >
                      <span className="text-[9px] font-bold uppercase tracking-wider">Set {setIdx + 1}</span>
                      <div className={`h-4 w-4 rounded-full border flex items-center justify-center transition-all ${
                        isChecked 
                          ? "bg-primary-orange border-transparent text-white" 
                          : "border-zinc-700 bg-transparent text-transparent"
                      }`}>
                        <Check className="h-2.5 w-2.5" />
                      </div>
                      <span className="text-3xs font-mono mt-0.5">{ex.reps} Reps</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Completed Workout Action Button */}
        <button
          onClick={handleFinishWorkout}
          className="w-full py-4 text-sm font-bold glass-btn-primary mt-6 flex items-center justify-center space-x-2 cursor-pointer shadow-xl shadow-primary-orange/10 hover:shadow-primary-orange/20"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Finish & Log Workout</span>
        </button>

      </div>

      {/* Floating Rest Timer at bottom */}
      {isRestActive && (
        <div className="fixed bottom-6 inset-x-4 max-w-md mx-auto z-40">
          <div className="glass-panel rounded-2xl border border-white/8 shadow-2xl p-4 bg-zinc-950/95 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-3xs font-bold text-zinc-500 uppercase tracking-wider block">
                Rest Timer (Next: {lastCompletedExerciseName.substring(0, 16)}...)
              </span>
              <span className="text-xs text-white font-semibold">
                Time to recover before next set.
              </span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-xl font-bold font-mono text-accent-lime">
                {formatTimer(restRemaining)}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRestRemaining((r) => r + 10)}
                  className="px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] text-zinc-300 hover:text-white font-bold cursor-pointer"
                >
                  +10s
                </button>
                <button
                  onClick={() => setIsRestActive(false)}
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 border border-white/5 text-[10px] text-zinc-400 hover:text-white font-bold cursor-pointer"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Workout complete popup card */}
      {isCompleteDialogOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-white/8 shadow-2xl relative overflow-hidden bg-zinc-950">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary-orange/50 to-transparent" />
            
            <div className="text-center space-y-6">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-primary-orange to-red-500 flex items-center justify-center mx-auto shadow-lg shadow-primary-orange/20 animate-bounce">
                <Sparkles className="h-7 w-7 text-white" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl sm:text-2xl font-extrabold font-outfit text-white">Workout Complete!</h2>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                  Sensational effort! You ran through the split successfully. Let's record the metrics.
                </p>
              </div>

              <div className="flex justify-center items-center gap-8 py-3 bg-white/2 border border-white/5 rounded-2xl">
                <div className="text-center">
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">Total Time</span>
                  <p className="text-lg font-bold text-white font-mono mt-0.5">{formatTimer(workoutDuration)}</p>
                </div>
                <div className="h-8 w-[1px] bg-white/5" />
                <div className="text-center">
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">Estimated Volume</span>
                  <p className="text-lg font-bold text-accent-lime font-mono mt-0.5">
                    {Math.round(workoutDuration / 60) * 75} Units
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-left">
                <label className="text-xs font-semibold text-zinc-400">Workout Notes (Log)</label>
                <textarea
                  value={workoutNotes}
                  onChange={(e) => setWorkoutNotes(e.target.value)}
                  placeholder="e.g. Raised barbell curl to 30kg. Felt light knee discomfort on reps 8+ of split squats."
                  rows={3}
                  className="w-full glass-input text-xs resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setIsCompleteDialogOpen(false)}
                  className="flex-1 py-3 text-xs font-bold bg-white/3 hover:bg-white/5 border border-white/5 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer"
                >
                  Edit Sets
                </button>
                <button
                  onClick={submitWorkoutLog}
                  disabled={logMutation.isPending}
                  className="flex-1 py-3 text-xs font-bold glass-btn-primary flex items-center justify-center space-x-1 cursor-pointer"
                >
                  {logMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <>
                      <span>Save & Log Session</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function WorkoutPlayerPage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex flex-col items-center justify-center bg-background-base">
        <Loader2 className="h-10 w-10 text-primary-orange animate-spin" />
        <p className="mt-4 text-zinc-400 text-sm font-medium font-mono">Initializing player...</p>
      </div>
    }>
      <WorkoutPlayerContent />
    </Suspense>
  );
}

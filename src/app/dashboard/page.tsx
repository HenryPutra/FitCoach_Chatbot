"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import { 
  Dumbbell, Flame, Clock, Award, Calendar, Sparkles, 
  MessageSquare, Play, ChevronRight, Activity, TrendingUp, History 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar 
} from "recharts";

interface WorkoutDay {
  id: string;
  dayName: string;
  exercises: {
    id: string;
    name: string;
    sets: number;
    reps: string;
    restSeconds: number;
    targetMuscle: string;
  }[];
}

interface ActivePlan {
  id: string;
  name: string;
  description: string;
  days: WorkoutDay[];
}

interface WorkoutLog {
  id: string;
  loggedAt: string;
  durationMins: number;
  notes: string | null;
}

// Helper to calculate active consecutive workout days streak
const calculateStreak = (workoutLogs: WorkoutLog[] | undefined): number => {
  if (!workoutLogs || workoutLogs.length === 0) return 0;
  
  // Extract unique dates in local date string format
  const loggedDates = new Set(
    workoutLogs.map(log => new Date(log.loggedAt).toDateString())
  );
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // Start checking from today or yesterday
  let checkDate = new Date(today);
  if (!loggedDates.has(checkDate.toDateString())) {
    checkDate = new Date(yesterday);
    if (!loggedDates.has(checkDate.toDateString())) {
      return 0; // No workout today or yesterday
    }
  }
  
  // Count consecutive days backward
  while (loggedDates.has(checkDate.toDateString())) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }
  
  return streak;
};

// Helper to calculate compliance rate based on preferredDays in current week
const calculateCompliance = (workoutLogs: WorkoutLog[] | undefined, preferredDays: number | undefined): number => {
  if (!workoutLogs || !preferredDays || preferredDays <= 0) return 0;
  
  const today = new Date();
  const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday, etc.
  const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;
  
  const monday = new Date(today);
  monday.setDate(today.getDate() - distanceToMonday);
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  // Count unique days in the current week when a workout was logged
  const loggedDaysThisWeek = new Set(
    workoutLogs
      .filter(log => {
        const logDate = new Date(log.loggedAt);
        return logDate >= monday && logDate <= sunday;
      })
      .map(log => new Date(log.loggedAt).toDateString())
  );
  
  const workoutsCount = loggedDaysThisWeek.size;
  return Math.min(100, Math.round((workoutsCount / preferredDays) * 100));
};

export default function DashboardPage() {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  // Avoid hydration mismatch for Recharts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Fetch active plan
  const { data: activePlan, isLoading: isActivePlanLoading } = useQuery<ActivePlan>({
    queryKey: ["activePlan", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("No user id");
      const res = await fetch(`/api/plan/active?userId=${user.id}`);
      if (res.status === 404) return null as any;
      if (!res.ok) throw new Error("Failed to fetch active plan");
      return res.json();
    },
    enabled: !!user,
  });

  // Fetch workout logs
  const { data: logs, isLoading: isLogsLoading } = useQuery<WorkoutLog[]>({
    queryKey: ["workoutLogs", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("No user id");
      const res = await fetch(`/api/logs?userId=${user.id}`);
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },
    enabled: !!user,
  });

  const chartData = logs && logs.length > 0
    ? [...logs]
        .reverse()
        .map((log) => {
          const dateObj = new Date(log.loggedAt);
          return {
            date: dateObj.toLocaleDateString("en-US", { weekday: "short" }),
            duration: log.durationMins,
            volume: log.durationMins * 75, // Simulated volume proxy
          };
        })
    : [];

  const totalSessions = logs?.length || 0;
  const averageDuration = logs && logs.length > 0 
    ? Math.round(logs.reduce((acc, curr) => acc + curr.durationMins, 0) / logs.length)
    : 0; // 0 instead of default 45 reference

  // Calculate actual workout streak
  const currentStreak = calculateStreak(logs);

  // Calculate actual weekly compliance rate
  const complianceRate = calculateCompliance(logs, profile?.preferredDays);

  if (isLoading || isActivePlanLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background-base">
        <Dumbbell className="h-10 w-10 text-primary-orange animate-spin" />
        <p className="mt-4 text-zinc-400 text-sm font-medium">Assembling dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background-base">
      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8 z-10">
        
        {/* Header Hero Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border border-white/5 relative overflow-hidden bg-black/40">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-outfit text-white">
              Welcome back, <span className="text-primary-orange">{profile?.fullName || "Athlete"}</span>
            </h1>
            <p className="text-zinc-400 text-xs">
              Goal: <strong className="text-white">{profile?.fitnessGoal.replace("_", " ")}</strong> | Level: <strong className="text-white">{profile?.fitnessLevel}</strong>
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Link
              href="/planner"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold glass-btn-secondary flex items-center space-x-1.5 cursor-pointer text-zinc-300 hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary-orange" />
              <span>Regenerate Split</span>
            </Link>
            <Link
              href="/chat"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold glass-btn-primary flex items-center space-x-1.5 cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Coach Desk</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Card 1: Streak */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center space-x-4">
            <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center flex-shrink-0">
              <Flame className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Active Streak</span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{currentStreak} Days</h3>
            </div>
          </div>

          {/* Card 2: Workouts Logged */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center space-x-4">
            <div className="h-10 w-10 rounded-xl bg-accent-lime/10 border border-accent-lime/20 flex items-center justify-center flex-shrink-0">
              <Dumbbell className="h-5 w-5 text-accent-lime" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Total Logs</span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{totalSessions} Sessions</h3>
            </div>
          </div>

          {/* Card 3: Average Duration */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center space-x-4">
            <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
              <Clock className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Avg Duration</span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{averageDuration} Mins</h3>
            </div>
          </div>

          {/* Card 4: Compliance Rate */}
          <div className="glass-panel rounded-2xl p-5 border border-white/5 flex items-center space-x-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
              <Award className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider">Compliance</span>
              <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">{complianceRate}% Target</h3>
            </div>
          </div>
        </div>

        {/* Plan & Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Active Workout Program (Left Col: 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-outfit text-white flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary-orange" />
                <span>Active AI Routine</span>
              </h3>
            </div>

            {activePlan ? (
              <div className="glass-panel rounded-2xl p-6 border border-white/5 space-y-6 relative overflow-hidden bg-black/35">
                <div className="space-y-1">
                  <h4 className="text-md font-extrabold text-white font-outfit leading-tight">{activePlan.name}</h4>
                  <p className="text-[10px] text-zinc-400 leading-relaxed font-inter">
                    {activePlan.description.substring(0, 160)}...
                  </p>
                </div>

                <div className="space-y-3">
                  {activePlan.days.map((day, idx) => (
                    <div 
                      key={day.id} 
                      className="p-3.5 rounded-xl bg-white/2 border border-white/3 flex items-center justify-between hover:bg-white/4 transition-colors group"
                    >
                      <div className="space-y-0.5">
                        <span className="text-2xs font-bold text-zinc-300 font-outfit group-hover:text-primary-orange transition-colors">
                          {day.dayName}
                        </span>
                        <span className="text-[9px] text-zinc-500 font-mono block">
                          {day.exercises.length} Exercises prescribed
                        </span>
                      </div>

                      <Link 
                        href={`/workouts?dayIndex=${idx}`}
                        className="h-8 w-8 rounded-full bg-primary-orange/10 hover:bg-primary-orange border border-primary-orange/20 hover:border-transparent flex items-center justify-center text-primary-orange hover:text-white transition-all shadow-sm"
                      >
                        <Play className="h-3 w-3 fill-current ml-0.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-8 border border-white/5 text-center space-y-4 flex flex-col items-center justify-center min-h-[300px]">
                <Dumbbell className="h-10 w-10 text-zinc-600 animate-pulse" />
                <h4 className="text-sm font-semibold text-white">No Program Generated</h4>
                <p className="text-2xs text-zinc-400 max-w-xs leading-relaxed">
                  You haven't generated your customized fitness program yet. Click below to begin.
                </p>
                <Link
                  href="/planner"
                  className="px-5 py-2.5 text-xs font-semibold glass-btn-primary"
                >
                  Start Planner Setup
                </Link>
              </div>
            )}
          </div>

          {/* Analytics Charts (Right Col: 7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-bold font-outfit text-white flex items-center gap-2">
              <Activity className="h-4 w-4 text-accent-lime" />
              <span>Training Analytics</span>
            </h3>

            {logs && logs.length > 0 ? (
              <div className="glass-panel rounded-2xl p-5 border border-white/5 space-y-6 bg-black/35">
                
                {/* Duration Area Chart */}
                <div className="space-y-2">
                  <span className="text-2xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-primary-orange" />
                    <span>Session Duration (Minutes)</span>
                  </span>
                  
                  <div className="h-48 w-full">
                    {isMounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={chartData}
                          margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ff5e3a" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#ff5e3a" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#71717a" 
                            fontSize={9} 
                            tickLine={false} 
                          />
                          <YAxis 
                            stroke="#71717a" 
                            fontSize={9} 
                            tickLine={false} 
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 15, 0.9)",
                              borderColor: "rgba(255, 255, 255, 0.08)",
                              borderRadius: "12px",
                              fontSize: "11px",
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="duration" 
                            stroke="#ff5e3a" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#colorDuration)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="w-full h-full bg-zinc-950/20 border border-white/2 rounded-xl animate-pulse flex items-center justify-center">
                        <span className="text-3xs text-zinc-500">Loading charts...</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Volume Bar Chart */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-2xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-accent-lime" />
                    <span>Estimated Volume Load (lbs/kg proxy)</span>
                  </span>

                  <div className="h-44 w-full">
                    {isMounted ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={chartData}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#71717a" 
                            fontSize={9} 
                            tickLine={false} 
                          />
                          <YAxis 
                            stroke="#71717a" 
                            fontSize={9} 
                            tickLine={false} 
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(10, 10, 15, 0.9)",
                              borderColor: "rgba(255, 255, 255, 0.08)",
                              borderRadius: "12px",
                              fontSize: "11px",
                            }}
                          />
                          <Bar 
                            dataKey="volume" 
                            fill="#d4fc34" 
                            radius={[4, 4, 0, 0]} 
                            maxBarSize={30}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="w-full h-full bg-zinc-950/20 border border-white/2 rounded-xl animate-pulse flex items-center justify-center">
                        <span className="text-3xs text-zinc-500">Loading charts...</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-8 border border-white/5 text-center space-y-4 flex flex-col items-center justify-center min-h-[350px] bg-black/35">
                <Activity className="h-10 w-10 text-zinc-600 animate-pulse" />
                <h4 className="text-sm font-semibold text-white">Belum Ada Analisis Latihan</h4>
                <p className="text-2xs text-zinc-400 max-w-xs leading-relaxed">
                  Belum ada riwayat latihan. Silakan lakukan dan simpan latihan pertama Anda untuk melihat grafik perkembangan di sini!
                </p>
                {activePlan && (
                  <Link
                    href="/workouts?dayIndex=0"
                    className="px-5 py-2.5 text-xs font-semibold glass-btn-primary flex items-center gap-1.5"
                  >
                    <Play className="h-3 w-3 fill-current ml-0.5" />
                    <span>Mulai Latihan Sekarang</span>
                  </Link>
                )}
              </div>
            )}
          </div>

        </div>

        {/* Workout History log preview */}
        <div className="space-y-4">
          <h3 className="text-base font-bold font-outfit text-white flex items-center gap-2">
            <History className="h-4 w-4 text-cyan-400" />
            <span>Workout Logs History</span>
          </h3>

          <div className="glass-panel rounded-2xl border border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-950/50 border-b border-white/5 text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">
                    <th className="px-6 py-4">Logged Date</th>
                    <th className="px-6 py-4">Duration</th>
                    <th className="px-6 py-4">Session Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
                  {logs && logs.length > 0 ? (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4 font-semibold text-white">
                          {new Date(log.loggedAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        <td className="px-6 py-4 font-mono text-primary-orange">{log.durationMins} Mins</td>
                        <td className="px-6 py-4 text-zinc-400 italic">
                          {log.notes || "No notes logged for this session."}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-zinc-500 text-xs italic">
                        No workouts completed yet. Your workouts logged will appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

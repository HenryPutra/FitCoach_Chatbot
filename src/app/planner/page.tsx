"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/navbar";
import { 
  ChevronRight, ChevronLeft, Dumbbell, Award, Target, Calendar, 
  Sparkles, CheckCircle2, ShieldAlert, BrainCircuit, Loader2 
} from "lucide-react";

type FitnessLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type FitnessGoal = "LOSE_WEIGHT" | "BUILD_MUSCLE" | "GET_FIT" | "IMPROVE_ENDURANCE";

export default function PlannerPage() {
  const { user, refreshProfile } = useAuth();
  const router = useRouter();

  // Wizard steps: 1 to 5
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [level, setLevel] = useState<FitnessLevel>("BEGINNER");
  const [goal, setGoal] = useState<FitnessGoal>("BUILD_MUSCLE");
  const [preferredDays, setPreferredDays] = useState(3);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(["BODYWEIGHT"]);
  const [selectedInjuries, setSelectedInjuries] = useState<string[]>([]);
  const [customInjury, setCustomInjury] = useState("");

  // Loading States during generation
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPhase, setGenerationPhase] = useState("");

  const equipmentOptions = [
    { id: "BODYWEIGHT", name: "Hanya Berat Badan", desc: "Tidak butuh alat tambahan" },
    { id: "DUMBBELLS", name: "Dumbbell", desc: "Dumbbell dasar" },
    { id: "BARBELL", name: "Barbell & Plat", desc: "Peralatan angkat beban berat" },
    { id: "GYM_MACHINES", name: "Mesin Gym Lengkap", desc: "Kabel, leg press, dll." },
    { id: "KETTLEBELL", name: "Kettlebell", desc: "Latihan fisik dinamis" },
    { id: "RESISTANCE_BANDS", name: "Resistance Band", desc: "Tali resistensi ramah sendi" },
  ];

  const injuryOptions = [
    { id: "KNEE_PAIN", name: "Nyeri Lutut", desc: "Kurangi squat/benturan keras" },
    { id: "BACK_PAIN", name: "Nyeri Punggung Bawah", desc: "Hindari deadlift berat/beban tulang belakang" },
    { id: "SHOULDER_PAIN", name: "Nyeri Bahu", desc: "Batasi gerakan overhead press" },
    { id: "WRIST_PAIN", name: "Sensitivitas Pergelangan", desc: "Modifikasi gerakan push-up/plank" },
  ];

  const nextStep = () => setStep((s) => Math.min(s + 1, 5));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleEquipmentToggle = (id: string) => {
    if (id === "BODYWEIGHT") {
      setSelectedEquipment(["BODYWEIGHT"]);
      return;
    }
    let updated = selectedEquipment.includes(id)
      ? selectedEquipment.filter((item) => item !== id)
      : [...selectedEquipment.filter((item) => item !== "BODYWEIGHT"), id];
    
    if (updated.length === 0) {
      updated = ["BODYWEIGHT"];
    }
    setSelectedEquipment(updated);
  };

  const handleInjuryToggle = (id: string) => {
    setSelectedInjuries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!user) return;
    setIsGenerating(true);
    setErrorMsg("");

    // Setup animated loading text phases in Indonesian
    const phases = [
      "Mengamankan parameter profil...",
      "Menganalisis volume latihan optimal...",
      "Berkonsultasi dengan Pelatih AI Gemini...",
      "Merancang pembagian otot target...",
      "Menyusun waktu istirahat dan gerakan...",
      "Menulis program latihan ke database...",
      "Menyiapkan asisten pelatih pribadi Anda...",
    ];

    let phaseIndex = 0;
    setGenerationPhase(phases[0]);
    const phaseInterval = setInterval(() => {
      phaseIndex = (phaseIndex + 1) % phases.length;
      setGenerationPhase(phases[phaseIndex]);
    }, 2200);

    try {
      const allInjuries = [...selectedInjuries];
      if (customInjury.trim()) {
        allInjuries.push(customInjury.trim().toUpperCase().replace(/\s+/g, "_"));
      }

      const profilePayload = {
        id: user.id,
        email: user.email!,
        fullName: fullName || user.email?.split("@")[0] || "Athlete",
        fitnessLevel: level,
        fitnessGoal: goal,
        equipment: selectedEquipment,
        injuries: allInjuries,
        preferredDays,
      };

      // 1. Save Profile
      const profileResponse = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profilePayload),
      });

      if (!profileResponse.ok) {
        const errData = await profileResponse.json().catch(() => ({}));
        console.error("Profile save failed detail:", errData);
        throw new Error(errData.error || errData.message || "Failed to save user profile");
      }

      // 2. Generate Plan
      const planResponse = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });

      if (!planResponse.ok) {
        throw new Error("Gemini generation failed. Please check your API keys.");
      }

      clearInterval(phaseInterval);
      setGenerationPhase("Success! Loading your coaching desk...");
      await refreshProfile();
      
      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (err: any) {
      console.error(err);
      clearInterval(phaseInterval);
      setErrorMsg(err.message || "An error occurred during routine generation.");
      setIsGenerating(false);
    }
  };

  const [errorMsg, setErrorMsg] = useState("");

  const pageVariants = {
    initial: { opacity: 0, x: 20 },
    in: { opacity: 1, x: 0 },
    out: { opacity: 0, x: -20 },
  };

  const pageTransition = {
    type: "tween" as const,
    ease: "anticipate" as const,
    duration: 0.3,
  };

  return (
    <div className="flex-1 flex flex-col bg-background-base">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 relative z-10">
        <AnimatePresence mode="wait">
          {isGenerating ? (
            <motion.div
              key="generating-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg glass-panel rounded-2xl p-8 border border-white/5 text-center space-y-6"
            >
              <div className="relative h-20 w-20 mx-auto flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-white/5 animate-pulse" />
                <Loader2 className="h-10 w-10 text-primary-orange animate-spin" />
                <BrainCircuit className="absolute h-5 w-5 text-accent-lime animate-bounce" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold font-outfit text-white">Membuat Program Latihan Anda</h3>
                <p className="text-sm text-zinc-400 font-mono h-6 animate-pulse">
                  {generationPhase}
                </p>
              </div>

              <div className="w-full bg-zinc-950 rounded-full h-1.5 overflow-hidden border border-white/5">
                <motion.div 
                  className="bg-gradient-to-r from-primary-orange to-red-500 h-full rounded-full"
                  animate={{ 
                    width: ["10%", "35%", "65%", "85%", "95%"],
                  }}
                  transition={{ 
                    duration: 15,
                    ease: "easeInOut"
                  }}
                />
              </div>

              <p className="text-[10px] text-zinc-500 leading-relaxed max-w-xs mx-auto">
                Mohon tunggu beberapa saat. Pelatih AI sedang mengevaluasi parameter tubuh, metrik volume, dan menyusun pembagian program latihan mingguan Anda.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={`step-${step}`}
              variants={pageVariants}
              initial="initial"
              animate="in"
              exit="out"
              transition={pageTransition}
              className="w-full max-w-2xl glass-panel rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden flex flex-col min-h-[500px]"
            >
              {/* Top Progress Bar */}
              <div className="w-full bg-zinc-950 h-1.5 flex border-b border-white/5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-full transition-all duration-300 ${
                      s <= step ? "bg-gradient-to-r from-primary-orange to-red-500" : "bg-transparent"
                    }`}
                  />
                ))}
              </div>

              {/* Wizard Content */}
              <div className="p-6 sm:p-10 flex-1 flex flex-col justify-between">
                <div>
                  {/* Step Title Header */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-3xs font-bold text-primary-orange tracking-widest uppercase font-mono">
                      Langkah {step} dari 5
                    </span>
                    <span className="text-3xs font-mono text-zinc-500">
                      Panduan Memulai
                    </span>
                  </div>

                  {step === 1 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold font-outfit text-white">Mari mulai dengan nama Anda</h2>
                        <p className="text-xs text-zinc-400">Bagaimana pelatih AI kami harus memanggil Anda?</p>
                      </div>
                      <div className="space-y-1.5 pt-4">
                        <label className="text-xs font-semibold text-zinc-400">Nama Atlet</label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Masukkan nama Anda"
                          className="w-full glass-input text-base py-3"
                          autoFocus
                        />
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold font-outfit text-white">Tingkat Kebugaran & Target</h2>
                        <p className="text-xs text-zinc-400">Bantu AI menyesuaikan volume latihan awal dan intensitas target Anda.</p>
                      </div>

                      {/* Fitness Level Grid */}
                      <div className="space-y-3">
                        <span className="text-xs font-semibold text-zinc-400 block">Tingkat Pengalaman</span>
                        <div className="grid grid-cols-3 gap-3">
                          {(["BEGINNER", "INTERMEDIATE", "ADVANCED"] as FitnessLevel[]).map((l) => (
                            <button
                              key={l}
                              type="button"
                              onClick={() => setLevel(l)}
                              className={`py-3 px-2 text-center rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                level === l
                                  ? "border-primary-orange bg-primary-orange/10 text-white shadow-md"
                                  : "border-white/5 bg-white/2 text-zinc-400 hover:text-zinc-200 hover:bg-white/4"
                              }`}
                            >
                              {l === "BEGINNER" ? "Pemula" : l === "INTERMEDIATE" ? "Menengah" : "Lanjut"}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Goal Grid */}
                      <div className="space-y-3 pt-3">
                        <span className="text-xs font-semibold text-zinc-400 block">Fokus Target Utama</span>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: "BUILD_MUSCLE", name: "Membangun Otot", icon: Dumbbell },
                            { id: "LOSE_WEIGHT", name: "Menurunkan Berat", icon: Target },
                            { id: "GET_FIT", name: "Menjaga Kebugaran", icon: Sparkles },
                            { id: "IMPROVE_ENDURANCE", name: "Ketahanan Kardio", icon: Calendar },
                          ].map((g) => {
                            const isSelected = goal === g.id;
                            return (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setGoal(g.id as FitnessGoal)}
                                className={`p-4 text-left rounded-xl border flex items-center space-x-3 transition-all cursor-pointer ${
                                  isSelected
                                    ? "border-primary-orange bg-primary-orange/10 text-white"
                                    : "border-white/5 bg-white/2 text-zinc-400 hover:text-zinc-200 hover:bg-white/4"
                                }`}
                              >
                                <g.icon className={`h-5 w-5 ${isSelected ? "text-primary-orange" : "text-zinc-500"}`} />
                                <span className="text-xs font-semibold">{g.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold font-outfit text-white">Berapa hari latihan per minggu?</h2>
                        <p className="text-xs text-zinc-400">Pilih berapa banyak sesi latihan yang ingin Anda lakukan dalam seminggu.</p>
                      </div>

                      <div className="flex justify-center items-center gap-4 py-8">
                        {[2, 3, 4, 5, 6].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setPreferredDays(num)}
                            className={`h-14 w-14 rounded-2xl flex items-center justify-center text-lg font-bold border transition-all cursor-pointer ${
                              preferredDays === num
                                ? "border-primary-orange bg-primary-orange/10 text-white scale-105"
                                : "border-white/5 bg-white/2 text-zinc-400 hover:text-zinc-200 hover:bg-white/4"
                            }`}
                          >
                            {num}
                          </button>
                        ))}
                      </div>

                      <p className="text-center text-2xs text-zinc-500 font-mono">
                        Program latihan {preferredDays} hari sangat direkomendasikan untuk target {
                          goal === "BUILD_MUSCLE" ? "membangun otot" :
                          goal === "LOSE_WEIGHT" ? "menurunkan berat badan" :
                          goal === "GET_FIT" ? "menjaga kebugaran" : "ketahanan kardio"
                        }.
                      </p>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold font-outfit text-white">Pilih Alat yang Tersedia</h2>
                        <p className="text-xs text-zinc-400">Kami akan membatasi gerakan latihan sesuai dengan alat yang Anda miliki.</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto pr-2 pt-2">
                        {equipmentOptions.map((eq) => {
                          const isChecked = selectedEquipment.includes(eq.id);
                          return (
                            <button
                              key={eq.id}
                              type="button"
                              onClick={() => handleEquipmentToggle(eq.id)}
                              className={`p-3 text-left rounded-xl border flex flex-col transition-all cursor-pointer ${
                                isChecked
                                  ? "border-primary-orange bg-primary-orange/10 text-white"
                                  : "border-white/5 bg-white/2 text-zinc-400 hover:text-zinc-200 hover:bg-white/4"
                              }`}
                            >
                              <div className="flex justify-between items-center w-full">
                                <span className="text-xs font-bold">{eq.name}</span>
                                {isChecked && <CheckCircle2 className="h-4 w-4 text-primary-orange" />}
                              </div>
                              <span className="text-3xs text-zinc-500 mt-1">{eq.desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {step === 5 && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold font-outfit text-white">Cedera & Kendala Fisik</h2>
                        <p className="text-xs text-zinc-400">AI akan menghindari gerakan yang dapat memperburuk kondisi fisik Anda.</p>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        {injuryOptions.map((inj) => {
                          const isChecked = selectedInjuries.includes(inj.id);
                          return (
                            <button
                              key={inj.id}
                              type="button"
                              onClick={() => handleInjuryToggle(inj.id)}
                              className={`p-3 text-left rounded-xl border flex items-start space-x-2 transition-all cursor-pointer ${
                                isChecked
                                  ? "border-amber-500/50 bg-amber-500/10 text-amber-200"
                                  : "border-white/5 bg-white/2 text-zinc-400 hover:text-zinc-200 hover:bg-white/4"
                              }`}
                            >
                              <ShieldAlert className={`h-4 w-4 mt-0.5 ${isChecked ? "text-amber-400" : "text-zinc-500"}`} />
                              <div className="flex flex-col">
                                <span className="text-xs font-bold">{inj.name}</span>
                                <span className="text-3xs text-zinc-500 mt-0.5">{inj.desc}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5 pt-2">
                        <label className="text-xs font-semibold text-zinc-400">Cedera/Kendala Fisik Kustom Lainnya</label>
                        <input
                          type="text"
                          value={customInjury}
                          onChange={(e) => setCustomInjury(e.target.value)}
                          placeholder="misal: kista pergelangan tangan, skoliosis ringan (Opsional)"
                          className="w-full glass-input text-xs"
                        />
                      </div>

                      {errorMsg && (
                        <div className="p-3 bg-red-950/40 border border-red-500/20 text-red-400 rounded-xl text-2xs">
                          {errorMsg}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center pt-8 border-t border-white/5 mt-8">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={step === 1}
                    className={`flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-semibold border border-white/5 bg-white/3 text-zinc-400 hover:text-zinc-200 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Kembali</span>
                  </button>

                  {step < 5 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="flex items-center space-x-1 px-5 py-2.5 glass-btn-primary cursor-pointer text-xs font-semibold"
                    >
                      <span>Lanjut</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGenerate}
                      className="flex items-center space-x-1.5 px-6 py-3 glass-btn-primary cursor-pointer text-xs font-bold bg-gradient-to-r from-primary-orange to-red-500"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Buat Program Saya</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

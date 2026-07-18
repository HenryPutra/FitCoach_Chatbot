"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/auth-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import { 
  Send, BrainCircuit, Sparkles, User, Loader2, ArrowLeft, 
  MessageSquare, ShieldAlert, Apple, Flame, Dumbbell 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface ChatSession {
  id: string;
  messages: ChatMessage[];
}

const EMPTY_MESSAGES: ChatMessage[] = [];

export default function ChatPage() {
  const { user, profile, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Refs and constraints state for drag suggestions slider
  const suggestionsContainerRef = useRef<HTMLDivElement>(null);
  const suggestionsListRef = useRef<HTMLDivElement>(null);
  const [dragConstraints, setDragConstraints] = useState({ left: 0, right: 0 });

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push("/login");
    }
  }, [user, isAuthLoading, router]);

  // Fetch chat session history
  const { data: sessionData, isLoading: isHistoryLoading } = useQuery<ChatSession>({
    queryKey: ["chatSession", user?.id],
    queryFn: async () => {
      if (!user) throw new Error("No user id");
      const res = await fetch(`/api/chat?userId=${user.id}`);
      if (!res.ok) throw new Error("Failed to fetch session");
      return res.json();
    },
    enabled: !!user,
  });

  const messages = sessionData?.messages || EMPTY_MESSAGES;

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Recalculate drag boundaries on dimensions update
  useEffect(() => {
    if (suggestionsContainerRef.current && suggestionsListRef.current) {
      const containerWidth = suggestionsContainerRef.current.offsetWidth;
      const listWidth = suggestionsListRef.current.scrollWidth;
      const maxDrag = listWidth - containerWidth;
      setDragConstraints({
        left: maxDrag > 0 ? -maxDrag - 20 : 0,
        right: 0,
      });
    }
  }, [inputValue, messages]);

  // Submit message mutation
  const messageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      if (!user) throw new Error("No user ID");
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          message: messageText,
        }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onMutate: async (newMessage) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ["chatSession", user?.id] });
      const previousSession = queryClient.getQueryData(["chatSession", user?.id]);
      
      queryClient.setQueryData(["chatSession", user?.id], (old: any) => ({
        ...old,
        messages: [
          ...(old?.messages || []),
          {
            id: `temp-${Date.now()}`,
            role: "user",
            content: newMessage,
            createdAt: new Date().toISOString(),
          },
        ],
      }));

      return { previousSession };
    },
    onError: (err, newMsg, context: any) => {
      if (context?.previousSession) {
        queryClient.setQueryData(["chatSession", user?.id], context.previousSession);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatSession", user?.id] });
    },
  });

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || messageMutation.isPending) return;

    const text = inputValue.trim();
    setInputValue("");
    messageMutation.mutate(text);
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (messageMutation.isPending) return;
    messageMutation.mutate(suggestion);
  };

  // Indonesian suggestion tags for fitness / food
  const suggestions = [
    { text: "Lutut saya nyeri. Sesuaikan squat.", icon: ShieldAlert, color: "text-amber-400" },
    { text: "Berapa target asupan protein harian saya?", icon: Apple, color: "text-emerald-400" },
    { text: "Ganti gerakan bench press dengan pushup.", icon: Dumbbell, color: "text-cyan-400" },
    { text: "Rekomendasi makanan pre-workout.", icon: Flame, color: "text-primary-orange" },
  ];

  if (isAuthLoading || isHistoryLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background-base">
        <Loader2 className="h-10 w-10 text-primary-orange animate-spin" />
        <p className="mt-4 text-zinc-400 text-sm font-medium font-mono">Menghubungkan ke Pelatih AI...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background-base h-screen overflow-hidden">
      <Navbar />

      {/* Main chat layout wrapper - max-w-7xl for maximum horizontal width */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 flex flex-col md:flex-row gap-6 overflow-hidden z-10">
        
        {/* Sidebar Info (w-[22%] on desktop to make the chat container larger) */}
        <div className="hidden md:flex md:w-[22%] flex-col gap-4">
          <div className="glass-panel rounded-2xl p-5 border border-white/5 bg-black/40 space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-xl bg-primary-orange/10 border border-primary-orange/20 flex items-center justify-center">
                <BrainCircuit className="h-4.5 w-4.5 text-primary-orange" />
              </div>
              <h3 className="text-xs font-bold font-outfit text-white">Profil Atlet AI</h3>
            </div>

            <div className="space-y-3.5 text-3xs leading-relaxed text-zinc-400 font-inter">
              <p>
                Pelatih AI mengevaluasi parameter tubuh Anda untuk menyesuaikan sesi konsultasi ini:
              </p>
              
              <div className="space-y-2 border-t border-white/5 pt-3 text-zinc-300">
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-mono">ATLET:</span>
                  <span className="font-bold">{profile?.fullName || "Default"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-mono">TARGET:</span>
                  <span className="font-bold text-accent-lime">{profile?.fitnessGoal.replace("_", " ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 font-mono">TINGKAT:</span>
                  <span className="font-bold text-cyan-400">{profile?.fitnessLevel}</span>
                </div>
                <div className="flex justify-between flex-wrap gap-1">
                  <span className="text-zinc-500 font-mono w-full">KENDALA FISIK:</span>
                  <span className="font-bold text-amber-400 text-left">
                    {profile?.injuries && profile.injuries.length > 0 
                      ? profile.injuries.map(inj => inj.replace("_", " ")).join(", ") 
                      : "Tidak ada"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Timeline (Takes flex-1 to fill the remaining 78% width) */}
        <div className="flex-1 glass-panel rounded-2xl border border-white/5 bg-black/35 flex flex-col overflow-hidden h-full">
          {/* Chat Header */}
          <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between bg-black/30">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="h-9 w-9 rounded-full bg-zinc-800 border border-white/8 flex items-center justify-center">
                  <BrainCircuit className="h-4.5 w-4.5 text-accent-lime animate-pulse" />
                </div>
                <div className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-zinc-950" />
              </div>
              
              <div>
                <h4 className="text-xs font-bold text-white font-outfit">Pelatih AI Aktif</h4>
                <span className="text-3xs text-zinc-500 font-mono">Selalu Online | Konteks Aktif</span>
              </div>
            </div>
            
            <Link 
              href="/dashboard" 
              className="md:hidden flex items-center space-x-1 text-zinc-500 hover:text-white transition-colors text-2xs font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </Link>
          </div>

          {/* Chat Messages Log */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 px-6">
                <div className="h-12 w-12 rounded-2xl bg-white/3 border border-white/5 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-zinc-600" />
                </div>
                <h4 className="text-sm font-semibold text-white font-outfit">Mulai Konsultasi Kebugaran & Nutrisi</h4>
                <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                  Tanyakan apa saja tentang latihan fisik, modifikasi gerakan cedera, pola makan sehat, takaran protein, kalori, dan kebutuhan olahraga harian Anda.
                </p>
              </div>
            ) : (
              messages.map((m) => {
                const isUser = m.role === "user";
                return (
                  <div
                    key={m.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"} items-start gap-3`}
                  >
                    {!isUser && (
                      <div className="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-white/5 flex items-center justify-center flex-shrink-0 mt-1">
                        <BrainCircuit className="h-3.5 w-3.5 text-accent-lime" />
                      </div>
                    )}
                    
                    <div
                      className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed border ${
                        isUser
                          ? "bg-primary-orange/10 dark:bg-primary-orange/5 border-primary-orange/20 dark:border-primary-orange/15 text-zinc-900 dark:text-white font-medium"
                          : "bg-zinc-100 dark:bg-white/2 border-zinc-200 dark:border-white/5 text-zinc-800 dark:text-zinc-300"
                      }`}
                    >
                      {m.content.split("\n").map((line, idx) => (
                        <p key={idx} className={idx > 0 ? "mt-2" : ""}>
                          {line}
                        </p>
                      ))}
                    </div>

                    {isUser && (
                      <div className="h-7 w-7 rounded-full bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-white/5 flex items-center justify-center flex-shrink-0 mt-1 text-2xs font-semibold text-zinc-700 dark:text-white">
                        {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="h-3.5 w-3.5 text-zinc-500" />}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Thinking status bubble */}
            {messageMutation.isPending && (
              <div className="flex justify-start items-center gap-3">
                <div className="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-white/5 flex items-center justify-center">
                  <BrainCircuit className="h-3.5 w-3.5 text-accent-lime animate-spin" />
                </div>
                <div className="bg-zinc-100 dark:bg-white/2 border border-zinc-200 dark:border-white/5 rounded-2xl p-3.5 flex items-center space-x-1">
                  <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions (Rendered above input if messages count is low or input is empty) */}
          {inputValue.length === 0 && (
            <div 
              ref={suggestionsContainerRef}
              className="px-5 py-2.5 border-t border-white/3 overflow-hidden bg-black/10 select-none cursor-grab active:cursor-grabbing"
            >
              <motion.div
                ref={suggestionsListRef}
                drag="x"
                dragConstraints={dragConstraints}
                dragElastic={0.1}
                className="flex items-center gap-2 w-max"
              >
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSuggestionClick(s.text)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white/2 hover:bg-white/5 border border-white/5 hover:border-white/10 rounded-xl text-3xs font-semibold text-zinc-300 transition-all cursor-pointer flex-shrink-0"
                  >
                    <s.icon className={`h-3 w-3 ${s.color}`} />
                    <span>{s.text}</span>
                  </button>
                ))}
              </motion.div>
            </div>
          )}

          {/* Message Input Form */}
          <form 
            onSubmit={handleSend}
            className="p-4 border-t border-white/5 flex items-center gap-3 bg-black/25"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tanyakan pada Pelatih AI... (misal: alternatif squat, target protein, diet kalori)"
              className="flex-1 glass-input text-xs py-3.5"
            />
            
            <button
              type="submit"
              disabled={!inputValue.trim() || messageMutation.isPending}
              className="h-10 w-10 rounded-xl bg-primary-orange flex items-center justify-center text-white transition-all hover:bg-primary-orange/90 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

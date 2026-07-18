"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { createClient } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Mail, Lock, User, Loader2, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const { user, profile, isLoading } = useAuth();
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    if (!isLoading && user) {
      if (profile) {
        router.push("/dashboard");
      } else {
        router.push("/planner");
      }
    }
  }, [user, profile, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitLoading(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;
        
        // Supabase might require email confirmation. If user object is created but not session, ask them to check email.
        if (data?.user && !data.session) {
          setSignUpSuccess(true);
        } else {
          router.push("/planner");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setErrorMsg(err.message || "An authentication error occurred.");
    } finally {
      setIsSubmitLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background-base">
        <Loader2 className="h-10 w-10 text-primary-orange animate-spin" />
        <p className="mt-4 text-zinc-400 text-sm font-medium">Verifying session...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 relative overflow-hidden bg-background-base">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[350px] height-[350px] rounded-full bg-primary-orange/10 blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] height-[300px] rounded-full bg-accent-lime/5 blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-primary-orange to-red-500 flex items-center justify-center shadow-lg shadow-primary-orange/20 mb-4">
            <Dumbbell className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight font-outfit text-white">
            FitCoach <span className="text-primary-orange">AI</span>
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Your personalized AI Fitness Companion</p>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-panel rounded-2xl p-8 border border-white/5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary-orange/40 to-transparent" />
          
          {signUpSuccess ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6"
            >
              <div className="h-12 w-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6 text-emerald-400" />
              </div>
              <h2 className="text-xl font-semibold text-white font-outfit">Check Your Email</h2>
              <p className="text-zinc-400 text-sm mt-3 px-4 leading-relaxed">
                We've sent a verification link to <strong className="text-white">{email}</strong>. Please confirm your account to start your fitness journey.
              </p>
              <button
                onClick={() => setSignUpSuccess(false)}
                className="mt-6 text-sm text-primary-orange hover:text-primary-orange/80 font-medium transition-colors"
              >
                Back to Sign In
              </button>
            </motion.div>
          ) : (
            <>
              {/* Form Tab Toggles */}
              <div className="login-tab-container flex rounded-lg p-1 mb-8 border">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setErrorMsg("");
                  }}
                  className={`login-tab-btn flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-300 ${
                    !isSignUp ? "active" : "inactive"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setErrorMsg("");
                  }}
                  className={`login-tab-btn flex-1 py-2 text-xs font-semibold rounded-md transition-all duration-300 ${
                    isSignUp ? "active" : "inactive"
                  }`}
                >
                  Register
                </button>
              </div>

              {/* Form Input fields */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <AnimatePresence mode="popLayout">
                  {isSignUp && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-1.5"
                    >
                      <label className="text-xs font-medium text-zinc-300 ml-1">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="John Doe"
                          className="w-full !pl-10 pr-4 glass-input text-sm"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full !pl-10 pr-4 glass-input text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-xs font-medium text-zinc-300">Password</label>
                    {!isSignUp && (
                      <a href="#" className="text-2xs text-primary-orange hover:underline">
                        Forgot?
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full !pl-10 pr-4 glass-input text-sm"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-950/40 border border-red-500/20 text-red-400 rounded-xl text-xs"
                  >
                    {errorMsg}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitLoading}
                  className="w-full flex items-center justify-center py-3 px-4 glass-btn-primary cursor-pointer text-sm font-semibold mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <>
                      <span>{isSignUp ? "Create Account" : "Sign In"}</span>
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </div>

        {/* Demo Credentials Alert Panel */}
        <div className="mt-6 text-center text-xs text-zinc-500">
          <p>By signing up, you agree to our Terms and Workout Protocols.</p>
        </div>
      </div>
    </div>
  );
}

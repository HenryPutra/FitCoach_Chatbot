"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/auth-context";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Menu, X, LogOut, LayoutDashboard, Calendar, MessageSquare, User, Sun, Moon } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);

  // Hide nav items on auth pages
  const isAuthPage = pathname === "/login";
  const isOnboarding = pathname === "/planner";

  const navigationItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "AI Planner", href: "/planner", icon: Calendar },
    { name: "AI Coach Chat", href: "/chat", icon: MessageSquare },
  ];

  useEffect(() => {
    // Check initial theme state on client mount
    const theme = localStorage.getItem("theme");
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isLight = theme === "light" || (!theme && !systemPrefersDark);
    setIsLightMode(isLight);
  }, []);

  const toggleTheme = () => {
    const newLightMode = !isLightMode;
    setIsLightMode(newLightMode);
    if (newLightMode) {
      document.documentElement.classList.add("light");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.remove("light");
      localStorage.setItem("theme", "dark");
    }
  };

  if (isAuthPage) return null;

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 lg:px-8 py-4 pointer-events-none">
      <nav className="max-w-7xl mx-auto w-full glass-panel rounded-2xl px-6 py-3 flex items-center justify-between border border-white/5 shadow-lg shadow-black/20 pointer-events-auto bg-black/40">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-primary-orange to-red-500 flex items-center justify-center shadow-md shadow-primary-orange/15 transition-transform group-hover:scale-105">
            <Dumbbell className="h-5 w-5 text-white" />
          </div>
          <span className="font-extrabold font-outfit text-lg tracking-tight text-white group-hover:text-primary-orange transition-colors">
            FitCoach <span className="text-primary-orange">AI</span>
          </span>
        </Link>

        {/* Desktop Nav Items */}
        {!isOnboarding && user && (
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-nav-indicator"
                      className="absolute inset-0 bg-white/5 rounded-xl border border-white/5 -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <div className="flex items-center space-x-1.5">
                    <item.icon className="h-3.5 w-3.5" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Desktop Controls (Theme Toggle + Auth Status) */}
        <div className="hidden md:flex items-center space-x-4">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="h-8 w-8 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-zinc-400 hover:text-white transition-all cursor-pointer"
            title={isLightMode ? "Ubah ke Mode Gelap" : "Ubah ke Mode Terang"}
          >
            {isLightMode ? <Moon className="h-4 w-4 text-indigo-400" /> : <Sun className="h-4 w-4 text-amber-400" />}
          </button>

          {user ? (
            <div className="flex items-center space-x-3">
              <div className="flex flex-col text-right">
                <span className="text-xs font-semibold text-white">
                  {profile?.fullName || user.email?.split("@")[0] || "Athlete"}
                </span>
                <span className="text-3xs text-zinc-500 font-mono">
                  {profile?.fitnessLevel || "LEVEL_PENDING"}
                </span>
              </div>
              
              <div className="h-8 w-8 rounded-full bg-zinc-800 border border-white/5 flex items-center justify-center text-xs font-bold text-white shadow-inner">
                {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="h-4 w-4 text-zinc-400" />}
              </div>

              <button
                onClick={signOut}
                title="Sign Out"
                className="h-8 w-8 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/10 hover:border-red-500/30 flex items-center justify-center text-red-400 hover:text-red-300 transition-all cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link href="/login" className="px-4 py-2 text-xs font-semibold glass-btn-primary">
              Mulai Sekarang
            </Link>
          )}
        </div>

        {/* Mobile Controls (Theme Toggle + Menu Trigger) */}
        <div className="flex md:hidden items-center space-x-2 pointer-events-auto">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-white/5 border border-white/5 text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
            title={isLightMode ? "Ubah ke Mode Gelap" : "Ubah ke Mode Terang"}
          >
            {isLightMode ? <Moon className="h-4.5 w-4.5 text-indigo-400" /> : <Sun className="h-4.5 w-4.5 text-amber-400" />}
          </button>

          {!isOnboarding && user && (
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-white/5 border border-white/5 text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {mobileMenuOpen && !isOnboarding && user && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute left-4 right-4 top-20 glass-panel rounded-2xl p-6 border border-white/5 shadow-2xl bg-black/90 pointer-events-auto md:hidden"
          >
            {/* User Header */}
            <div className="flex items-center space-x-3 border-b border-white/5 pb-4 mb-4">
              <div className="h-10 w-10 rounded-full bg-zinc-800 border border-white/5 flex items-center justify-center text-sm font-bold text-white">
                {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : <User className="h-5 w-5 text-zinc-400" />}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">
                  {profile?.fullName || user.email?.split("@")[0] || "Athlete"}
                </h4>
                <p className="text-2xs text-zinc-500">{user.email}</p>
              </div>
            </div>

            {/* Links */}
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-white/5 text-white border border-white/5"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-white/2"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Logout Action */}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                signOut();
              }}
              className="mt-6 w-full flex items-center justify-center space-x-2 py-3 bg-red-950/20 hover:bg-red-950/40 border border-red-500/10 hover:border-red-500/30 text-red-400 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

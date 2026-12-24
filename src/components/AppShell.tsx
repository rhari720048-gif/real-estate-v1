"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  Building2,
  Users,
  MessageSquareMore,
  CalendarCheck2,
  BadgeIndianRupee,
  BarChart3,
  Settings,
  LogOut,
  Languages,
  Menu,
  X,
} from "lucide-react";
import { useBroker } from "@/context/BrokerContext";
import { LUXURY_SPRING } from "./MotionPrimitives";

export function AppShell({ children }: { children: ReactNode }) {
  const { broker, loading, lang, t, setLanguageLocal, logout } = useBroker();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-10 w-10 rounded-full border-4 border-teal-600 border-t-transparent"
        />
      </div>
    );
  }

  if (!broker) return null;

  const navItems = [
    { href: "/", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/properties", label: t.nav.properties, icon: Building2 },
    { href: "/customers", label: t.nav.customers, icon: Users },
    { href: "/leads", label: t.nav.leads, icon: MessageSquareMore },
    { href: "/visits", label: t.nav.visits, icon: CalendarCheck2 },
    { href: "/deals", label: t.nav.deals, icon: BadgeIndianRupee },
    { href: "/reports", label: t.nav.reports, icon: BarChart3 },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

  const mobilePrimary = navItems.slice(0, 4);
  const mobileSecondary = navItems.slice(4);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200/80 bg-white/85 backdrop-blur-xl px-4 py-6 z-30">
        <div className="flex items-center gap-3 px-3 mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-500 text-white font-black text-lg shadow-lg shadow-teal-700/25">
            GZ
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold tracking-tight text-slate-900 truncate">
              {broker.businessName}
            </p>
            <p className="text-xs text-teal-700 font-medium truncate">
              {t.appTitle}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "text-teal-800"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebarActive"
                    transition={LUXURY_SPRING}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200/70 -z-10"
                  />
                )}
                <Icon
                  className={`h-5 w-5 ${
                    active ? "text-teal-700" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-slate-200/80 pt-4">
          <button
            type="button"
            onClick={() => setLanguageLocal(lang === "en" ? "ta" : "en")}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-teal-700" />
              {lang === "en" ? "English" : "தமிழ்"}
            </span>
            <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-teal-700 shadow-xs">
              {lang === "en" ? "தமிழ்" : "EN"}
            </span>
          </button>

          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {broker.name}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {broker.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title={t.settings.signOut}
              aria-label={t.settings.signOut}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/85 backdrop-blur-xl px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-500 text-white font-black text-sm shadow-md">
            GZ
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">
              {broker.businessName}
            </p>
            <p className="text-[11px] text-slate-500">{broker.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguageLocal(lang === "en" ? "ta" : "en")}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-teal-700 cursor-pointer"
          >
            {lang === "en" ? "தமிழ்" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 cursor-pointer"
          >
            {moreOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-down Menu */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[61px] z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl p-4 shadow-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {mobileSecondary.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl p-3 text-sm font-semibold ${
                      active
                        ? "bg-teal-50 text-teal-800 border border-teal-200"
                        : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-teal-700" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-sm font-semibold text-rose-600 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {t.settings.signOut}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:pl-72 pb-24 lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-slate-200/80 bg-white/90 backdrop-blur-xl px-2 py-1.5 lg:hidden">
        {mobilePrimary.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold ${
                active ? "text-teal-700" : "text-slate-500"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="mobileBottomActive"
                  transition={LUXURY_SPRING}
                  className="absolute inset-0 rounded-xl bg-teal-50 -z-10"
                />
              )}
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-slate-500 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
          <span>{t.nav.more}</span>
        </button>
      </nav>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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
  Search,
} from "lucide-react";
import { useBroker } from "@/context/BrokerContext";
import { LUXURY_SPRING } from "./MotionPrimitives";
import { CommandPalette } from "./CommandPalette";

export function AppShell({ children }: { children: ReactNode }) {
  const { broker, loading, lang, t, setLanguageLocal, logout } = useBroker();
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-stone-900 border-t-transparent" />
      </div>
    );
  }

  if (!broker) return null;

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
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
    <div className="flex min-h-screen flex-col lg:flex-row bg-[#faf9f6]">
      {/* Global Route-Transition Progress Hairline */}
      <motion.div
        key={pathname}
        initial={{ scaleX: 0, opacity: 1, originX: 0 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-emerald-700 z-[70] pointer-events-none"
      />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-stone-200/80 bg-white px-3 py-5 z-30">
        <div className="flex items-center gap-2.5 px-2.5 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs tracking-tight">
            GZ
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-stone-900 truncate">
              {broker.businessName}
            </p>
            <p className="text-[11px] text-stone-500 truncate">
              {t.appTitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCmdOpen(true)}
          className="mb-4 flex w-full items-center justify-between rounded-lg border border-stone-200 bg-stone-50/70 px-2.5 py-1.5 text-xs text-stone-500 hover:border-stone-300 hover:bg-stone-100/70 cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-stone-400" />
            Quick jump...
          </span>
          <kbd className="rounded border border-stone-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-400">
            Ctrl K
          </kbd>
        </button>

        <nav className="flex-1 space-y-0.5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "text-emerald-950"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100/70"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebarActive"
                    transition={LUXURY_SPRING}
                    className="absolute inset-0 rounded-lg bg-emerald-50/90 border border-emerald-200/70 -z-10"
                  />
                )}
                <Icon
                  className={`h-4 w-4 transition-transform duration-150 ${
                    active ? "text-emerald-800" : "text-stone-400"
                  }`}
                />
                <motion.span
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.12 }}
                >
                  {item.label}
                </motion.span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-stone-100 pt-3">
          <button
            type="button"
            onClick={() => setLanguageLocal(lang === "en" ? "ta" : "en")}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2">
              <Languages className="h-3.5 w-3.5 text-stone-400" />
              {lang === "en" ? "English" : "தமிழ்"}
            </span>
            <span className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
              {lang === "en" ? "தமிழ்" : "EN"}
            </span>
          </button>

          <div className="flex items-center justify-between rounded-lg px-2.5 py-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-stone-900 truncate">
                {broker.name}
              </p>
              <p className="text-[11px] text-stone-400 truncate">
                {broker.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title={t.settings.signOut}
              aria-label={t.settings.signOut}
              className="flex h-7 w-7 items-center justify-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-red-600 cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-200/80 bg-white/90 backdrop-blur-md px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs">
            GZ
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-900 leading-tight">
              {broker.businessName}
            </p>
            <p className="text-[11px] text-stone-500">{broker.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLanguageLocal(lang === "en" ? "ta" : "en")}
            className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 cursor-pointer"
          >
            {lang === "en" ? "தமிழ்" : "EN"}
          </button>
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-label="Menu"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-700 cursor-pointer"
          >
            {moreOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-down Menu */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-x-0 top-[57px] z-40 border-b border-stone-200 bg-white p-4 shadow-lg lg:hidden"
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
                    className={`flex items-center gap-2 rounded-lg p-2.5 text-xs font-medium ${
                      active
                        ? "bg-emerald-900 text-white"
                        : "bg-stone-50 text-stone-700 border border-stone-200/60"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-2 text-xs font-medium text-red-600 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.settings.signOut}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 lg:pl-60 pb-24 lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-stone-200/80 bg-white/95 backdrop-blur-md px-2 py-1.5 lg:hidden">
        {mobilePrimary.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium ${
                active ? "text-stone-900" : "text-stone-500"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="mobileBottomActive"
                  transition={LUXURY_SPRING}
                  className="absolute inset-0 rounded-lg bg-stone-100 -z-10"
                />
              )}
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium text-stone-500 cursor-pointer"
        >
          <Menu className="h-4 w-4" />
          <span>{t.nav.more}</span>
        </button>
      </nav>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}

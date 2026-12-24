"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import {
  ArrowLeft,
  Compass,
  Home,
  LayoutDashboard,
  Building2,
  MapPinOff,
} from "lucide-react";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function NotFoundPage() {
  const router = useRouter();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [-180, 180], [4, -4]);
  const rotateY = useTransform(smoothX, [-180, 180], [-5, 5]);
  const badgeX = useTransform(smoothX, [-180, 180], [-8, 8]);
  const badgeY = useTransform(smoothY, [-180, 180], [-6, 6]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen bg-[#faf9f6] text-stone-900 flex flex-col justify-between overflow-hidden selection:bg-emerald-900 selection:text-white"
    >
      {/* Subtle Architectural Drafting Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(214, 211, 209, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(214, 211, 209, 0.45) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf9f6] via-transparent to-[#faf9f6]"
      />

      {/* Minimal Top Brand Header */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs shadow-xs"
          >
            GZ
          </motion.div>
          <span className="text-sm font-semibold text-stone-900 group-hover:text-emerald-900 transition-colors">
            GEN-Z Realty
          </span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white/90 px-3 py-1 text-[11px] font-medium text-stone-600 tabular-nums">
          <Compass className="h-3.5 w-3.5 text-emerald-800" />
          ERR · 404
        </span>
      </header>

      {/* Center Interactive Architectural Card */}
      <main className="relative z-10 mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 flex flex-col items-center text-center">
        <motion.div
          style={{ rotateX, rotateY, transformPerspective: 1000 }}
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: LUXURY_EASE }}
          className="relative w-full rounded-3xl border border-stone-200/90 bg-white/95 backdrop-blur-md p-7 sm:p-12 shadow-[0_24px_64px_-20px_rgba(28,25,23,0.14)]"
        >
          {/* Floating Coordinate Pill */}
          <motion.div
            style={{ x: badgeX, y: badgeY }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-950"
          >
            <MapPinOff className="h-3.5 w-3.5 text-emerald-800" />
            Plot Not Found · Route Unmapped
          </motion.div>

          {/* Animated Architectural Blueprint House + 404 SVG */}
          <div className="relative mx-auto mb-6 flex items-center justify-center">
            <svg
              viewBox="0 0 320 140"
              className="w-64 sm:w-80 h-auto overflow-visible"
              aria-hidden="true"
            >
              {/* Baseline */}
              <motion.line
                x1="20"
                y1="122"
                x2="300"
                y2="122"
                stroke="#d6d3d1"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: LUXURY_EASE }}
              />

              {/* Architectural House Wireframe */}
              <motion.path
                d="M110 122 V66 L160 28 L210 66 V122"
                fill="none"
                stroke="#064e3b"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.95, delay: 0.12, ease: LUXURY_EASE }}
              />

              {/* Roof Overhang Accent */}
              <motion.path
                d="M98 74 L160 28 L222 74"
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, delay: 0.35, ease: LUXURY_EASE }}
              />

              {/* Doorway */}
              <motion.path
                d="M148 122 V90 H172 V122"
                fill="none"
                stroke="#57534e"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: 0.5, ease: LUXURY_EASE }}
              />

              {/* Animated Survey Ping */}
              <motion.circle
                cx="160"
                cy="28"
                r="4"
                fill="#059669"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.75, type: "spring", stiffness: 300, damping: 18 }}
              />
              <motion.circle
                cx="160"
                cy="28"
                r="14"
                fill="none"
                stroke="#10b981"
                strokeWidth="1.5"
                initial={{ scale: 0.4, opacity: 0.8 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{
                  repeat: Infinity,
                  duration: 2.2,
                  ease: "easeOut",
                  delay: 0.9,
                }}
              />
            </svg>
          </div>

          {/* Typographic 404 + Copy */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: LUXURY_EASE }}
            className="space-y-3"
          >
            <p className="text-5xl sm:text-7xl font-semibold tracking-tight text-stone-900 tabular-nums leading-none">
              4<span className="text-emerald-800">0</span>4
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-stone-900">
              This address isn&apos;t on our map.
            </h1>
            <p className="mx-auto max-w-md text-sm text-stone-600 leading-relaxed">
              The listing or workspace page you&apos;re looking for may have been
              sold, moved, or the URL might have a typo.
            </p>
          </motion.div>

          {/* Primary Recovery Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.32, ease: LUXURY_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-800 transition-colors"
              >
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-900" />
                Broker Dashboard
              </Link>
            </motion.div>

            <motion.button
              type="button"
              onClick={() => router.back()}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </motion.button>
          </motion.div>

          {/* Quick Jump Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.45 }}
            className="mt-8 pt-6 border-t border-stone-100 flex flex-wrap items-center justify-center gap-2 text-xs text-stone-500"
          >
            <span className="inline-flex items-center gap-1 mr-1">
              <Building2 className="h-3.5 w-3.5 text-stone-400" />
              Quick jump:
            </span>
            {[
              { href: "/#properties-section", label: "Browse Properties" },
              { href: "/#enquiry-form", label: "Submit Enquiry" },
              { href: "/properties", label: "Manage Listings" },
              { href: "/leads", label: "Leads Board" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg bg-stone-100/80 px-2.5 py-1 font-medium text-stone-700 hover:bg-emerald-50 hover:text-emerald-900 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </motion.div>
        </motion.div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-stone-400">
        GEN-Z Simple Real Estate Broker Manager
      </footer>
    </div>
  );
}

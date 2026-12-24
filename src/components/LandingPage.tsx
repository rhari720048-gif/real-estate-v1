"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Building2,
  Users,
  MessageSquareMore,
  CalendarCheck2,
  BadgeIndianRupee,
  Languages,
  Command,
  CheckCircle2,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";
import { LUXURY_SPRING, SMOOTH_EASE } from "@/components/MotionPrimitives";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Add Property",
    desc: "Save residential or commercial listings with price, area, bedrooms, photos, and availability status in seconds.",
    metric: "Under 20s per listing",
  },
  {
    step: "02",
    title: "Capture Enquiry",
    desc: "Record buyer or tenant enquiries from Phone, WhatsApp, or Referral and link them straight to a customer.",
    metric: "Zero duplicate entries",
  },
  {
    step: "03",
    title: "Smart Property Match",
    desc: "Instantly score available properties against a customer's budget range, preferred location, and type.",
    metric: "Budget + Area scoring",
  },
  {
    step: "04",
    title: "Follow-ups & Site Visits",
    desc: "Set follow-up dates that surface on your Today's Focus dashboard and schedule site visits in one click.",
    metric: "Never miss a call",
  },
  {
    step: "05",
    title: "Close Deal & Commission",
    desc: "Record deal value, auto-calculate agreed commission, and track received vs pending payments effortlessly.",
    metric: "Live collection tracker",
  },
];

export function LandingPage() {
  const [previewTab, setPreviewTab] = useState<"dashboard" | "board" | "match">("dashboard");
  const [activeStep, setActiveStep] = useState(0);
  const [demoLang, setDemoLang] = useState<"en" | "ta">("en");

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 selection:bg-emerald-900 selection:text-white">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#faf9f6]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs">
              GZ
            </div>
            <span className="text-sm font-semibold tracking-tight text-stone-900">
              GEN-Z Broker
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-stone-600">
            <a href="#workflow" className="hover:text-stone-900 transition-colors">
              Workflow
            </a>
            <a href="#features" className="hover:text-stone-900 transition-colors">
              Features
            </a>
            <Link href="/login" className="hover:text-stone-900 transition-colors">
              Demo Login
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors shadow-xs"
            >
              Broker Sign In
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section + Interactive Live Preview */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6 lg:pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: SMOOTH_EASE }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-medium text-emerald-900">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                Built for Independent Real Estate Brokers
              </div>

              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-stone-900">
                One broker.{" "}
                <span className="text-emerald-900">One simple dashboard.</span>{" "}
                All business in one place.
              </h1>

              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
                Manage property listings, buyer &amp; tenant enquiries, smart
                property matching, site visits, and commission tracking — fast,
                mobile-first, and free of enterprise bloat.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-800 transition-colors shadow-[0_6px_20px_-6px_rgba(6,78,59,0.4)]"
                  >
                    Launch Demo Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
                <a
                  href="#workflow"
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-3 text-sm font-medium text-stone-700 hover:bg-stone-50 transition-colors"
                >
                  See How It Works
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-stone-500">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  Isolated Broker Accounts
                </span>
                <span className="flex items-center gap-1.5">
                  <Languages className="h-4 w-4 text-emerald-700" />
                  English &amp; தமிழ் Ready
                </span>
              </div>
            </motion.div>

            {/* Interactive Product Preview Widget */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1, ease: SMOOTH_EASE }}
              className="lg:col-span-6"
            >
              <div className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 shadow-[0_20px_50px_-12px_rgba(28,25,23,0.12)]">
                {/* Preview Window Header & Interactive Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3.5 mb-4">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  </div>

                  <div className="flex rounded-lg bg-stone-100 p-0.5">
                    {(
                      [
                        { id: "dashboard", label: "Dashboard" },
                        { id: "board", label: "Lead Board" },
                        { id: "match", label: "Property Match" },
                      ] as const
                    ).map((tb) => {
                      const active = previewTab === tb.id;
                      return (
                        <button
                          key={tb.id}
                          type="button"
                          onClick={() => setPreviewTab(tb.id)}
                          className={`relative rounded-md px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                            active ? "text-emerald-950" : "text-stone-500 hover:text-stone-800"
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="heroPreviewTab"
                              transition={LUXURY_SPRING}
                              className="absolute inset-0 rounded-md bg-white shadow-xs"
                            />
                          )}
                          <span className="relative z-10">{tb.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Preview Content */}
                <AnimatePresence mode="wait">
                  {previewTab === "dashboard" && (
                    <motion.div
                      key="prev-dash"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3"
                    >
                      <div className="rounded-xl bg-emerald-950 p-4 text-white">
                        <p className="text-[11px] text-emerald-300">
                          Today&apos;s Briefing
                        </p>
                        <p className="mt-1 text-base font-semibold">
                          2 follow-ups due · ₹60,000 collected
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 tabular-nums">
                        <div className="rounded-xl border border-stone-200 p-3">
                          <p className="text-[10px] text-stone-500">Active</p>
                          <p className="text-lg font-semibold text-stone-900">12</p>
                        </div>
                        <div className="rounded-xl border border-stone-200 p-3">
                          <p className="text-[10px] text-stone-500">Enquiries</p>
                          <p className="text-lg font-semibold text-stone-900">8</p>
                        </div>
                        <div className="rounded-xl border border-stone-200 p-3">
                          <p className="text-[10px] text-stone-500">Visits</p>
                          <p className="text-lg font-semibold text-emerald-800">3</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {previewTab === "board" && (
                    <motion.div
                      key="prev-board"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="grid grid-cols-3 gap-2.5"
                    >
                      {[
                        { col: "Interested", name: "Arjun K.", prop: "3BHK Anna Nagar" },
                        { col: "Visit", name: "Priya D.", prop: "2BHK OMR Flat" },
                        { col: "Closed", name: "Senthil N.", prop: "Tambaram Plot" },
                      ].map((item) => (
                        <div
                          key={item.col}
                          className="rounded-xl border border-stone-200 bg-stone-50/70 p-2.5 space-y-2"
                        >
                          <p className="text-[10px] font-semibold text-stone-500 uppercase">
                            {item.col}
                          </p>
                          <div className="rounded-lg border border-stone-200 bg-white p-2.5 shadow-xs">
                            <p className="text-xs font-semibold text-stone-900">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-stone-500 truncate">
                              {item.prop}
                            </p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {previewTab === "match" && (
                    <motion.div
                      key="prev-match"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-2.5"
                    >
                      <div className="flex items-center justify-between rounded-xl border border-stone-200 p-3.5">
                        <div>
                          <p className="text-xs font-semibold text-stone-900">
                            Skyline Emerald 3BHK
                          </p>
                          <p className="text-[11px] text-stone-500">
                            Anna Nagar · ₹95.0 L
                          </p>
                        </div>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          98% Match
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-stone-200 p-3.5">
                        <div>
                          <p className="text-xs font-semibold text-stone-900">
                            Palm Grove Villa
                          </p>
                          <p className="text-[11px] text-stone-500">
                            ECR · ₹1.85 Cr
                          </p>
                        </div>
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          86% Match
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Interactive 5-Step Broker Workflow */}
        <section id="workflow" className="border-y border-stone-200/80 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Complete Broker Workflow
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
                From adding a listing to collecting commission.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-2">
                {WORKFLOW_STEPS.map((s, idx) => {
                  const active = activeStep === idx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`w-full text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        active
                          ? "border-emerald-800/30 bg-emerald-50/70"
                          : "border-stone-200/80 bg-white hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                          Step {s.step}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {s.metric}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-stone-900">
                        {s.title}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl border border-stone-200 bg-[#faf9f6] p-8 space-y-4"
                  >
                    <span className="inline-block rounded-md bg-emerald-900 px-2.5 py-1 text-xs font-semibold text-white tabular-nums">
                      Step {WORKFLOW_STEPS[activeStep].step}
                    </span>
                    <h3 className="text-2xl font-semibold text-stone-900">
                      {WORKFLOW_STEPS[activeStep].title}
                    </h3>
                    <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                      {WORKFLOW_STEPS[activeStep].desc}
                    </p>
                    <div className="pt-2 flex items-center gap-2 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      {WORKFLOW_STEPS[activeStep].metric}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Feature Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Bilingual Interactive Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                  <Languages className="h-4 w-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setDemoLang((l) => (l === "en" ? "ta" : "en"))}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 cursor-pointer"
                >
                  {demoLang === "en" ? "Switch to தமிழ்" : "Switch to English"}
                </button>
              </div>
              <h3 className="text-base font-semibold text-stone-900">
                {demoLang === "en"
                  ? "English & Tamil Support"
                  : "தமிழ் & ஆங்கிலம்"}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                {demoLang === "en"
                  ? "Switch the entire workspace between English and Tamil with one click from the sidebar or settings."
                  : "உங்கள் மொத்த டாஷ்போர்டையும் ஒரே கிளிக்கில் தமிழ் அல்லது ஆங்கிலத்தில் பயன்படுத்தலாம்."}
              </p>
            </motion.div>

            {/* Command Palette Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.05 }}
              className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-4"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <Command className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">
                Instant Ctrl+K Search
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Jump to any screen or search live properties and customer phone numbers in milliseconds.
              </p>
            </motion.div>

            {/* Smart Matching Card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-stone-200/90 bg-white p-6 space-y-4"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <h3 className="text-base font-semibold text-stone-900">
                Drag-and-Drop &amp; Matching
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Drag leads across pipeline stages and match customers with available listings automatically.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="rounded-2xl bg-emerald-950 p-8 sm:p-10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold">
                Ready to see the live workspace?
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-emerald-200/85">
                Sign in with the 1-click Demo Broker account and test every module.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-50 transition-colors shrink-0"
            >
              Open Demo Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

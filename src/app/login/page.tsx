"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Building2,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useBroker } from "@/context/BrokerContext";
import { LUXURY_SPRING, TactileButton } from "@/components/MotionPrimitives";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("GEN-Z Realty");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const router = useRouter();
  const { refreshBroker } = useBroker();

  const fillDemo = () => {
    setMode("login");
    setEmail("demo@genzbroker.in");
    setPassword("Demo@1234");
    setError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, phone, businessName, language: "en" };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed");
        setSubmitting(false);
        return;
      }

      await refreshBroker();
      router.replace("/");
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Left Architectural Hero Panel */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="relative flex flex-col justify-between bg-slate-950 p-8 sm:p-12 lg:w-[52%] text-white overflow-hidden"
      >
        {/* Subtle Architectural Background Image */}
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80"
          alt="Luxury Real Estate"
          className="absolute inset-0 h-full w-full object-cover opacity-25 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-teal-950/95 via-slate-950/90 to-emerald-950/90" />
        <div className="absolute -top-28 -right-28 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-28 -left-28 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl" />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/25">
              GZ
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-white">
                GEN-Z Neural-X
              </p>
              <p className="text-xs font-medium text-emerald-300">
                Simple Real Estate Broker Manager
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-200 border border-white/15 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Demo Ready
          </span>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-10 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1.5 text-xs font-semibold text-emerald-300 border border-emerald-400/25 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            Built for Independent Brokers &amp; Property Consultants
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.1] text-white">
            One broker. <br />
            <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
              One simple dashboard.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Manage properties, buyer &amp; tenant enquiries, smart property
            matching, site visits, and commission tracking — fast, mobile-first,
            and zero enterprise clutter.
          </p>

          {/* Floating Feature Pills */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <motion.div
              whileHover={{ y: -2 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md"
            >
              <TrendingUp className="h-5 w-5 text-emerald-400 mb-1.5" />
              <p className="text-xs font-bold text-white">Smart Property Match</p>
              <p className="text-[11px] text-slate-400">
                Instant budget &amp; area scoring
              </p>
            </motion.div>
            <motion.div
              whileHover={{ y: -2 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md"
            >
              <CheckCircle2 className="h-5 w-5 text-teal-300 mb-1.5" />
              <p className="text-xs font-bold text-white">Commission Tracker</p>
              <p className="text-[11px] text-slate-400">
                Agreed, received &amp; pending
              </p>
            </motion.div>
          </div>
        </div>

        {/* Footer Badges */}
        <div className="relative z-10 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-300">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Isolated Broker Workspaces
          </span>
          <span className="flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-emerald-400" />
            English &amp; தமிழ் Bilingual
          </span>
        </div>
      </motion.div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 bg-gradient-to-br from-slate-50 via-white to-teal-50/40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={LUXURY_SPRING}
          className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white/95 p-7 sm:p-9 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12)] backdrop-blur-xl"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your workspace"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {mode === "login"
                ? "Sign in to manage your properties, leads & deals"
                : "Get started in 30 seconds — no credit card needed"}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`relative rounded-xl py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                  mode === m ? "text-teal-900" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {mode === m && (
                  <motion.div
                    layoutId="authTab"
                    transition={LUXURY_SPRING}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {m === "login" ? "Sign In" : "Create Account"}
                </span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {mode === "register" && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Karthik Sundaram"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="GEN-Z Realty"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98401 23456"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="broker@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={mode === "register" ? 8 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Toggle password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600 border border-rose-200"
                >
                  {error}
                </motion.p>
              )}

              <TactileButton
                type="submit"
                disabled={submitting}
                className="w-full mt-2"
              >
                {submitting
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In to Workspace"
                    : "Create Broker Account"}
                <ArrowRight className="h-4 w-4" />
              </TactileButton>
            </motion.form>
          </AnimatePresence>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={fillDemo}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50 to-emerald-50 px-4 py-3 text-xs font-bold text-teal-900 hover:from-teal-100 hover:to-emerald-100 transition-all cursor-pointer shadow-xs"
            >
              <Sparkles className="h-4 w-4 text-teal-600" />
              Fill Demo Broker Credentials (Client Preview)
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

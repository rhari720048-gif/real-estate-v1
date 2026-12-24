"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Building2, Sparkles, ShieldCheck, ArrowRight, Eye, EyeOff } from "lucide-react";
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
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Hero Panel */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="relative flex flex-col justify-between bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 p-8 sm:p-12 lg:w-1/2 text-white overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-teal-300/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 font-black text-xl">
            GZ
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight">
              GEN-Z Neural-X
            </p>
            <p className="text-xs text-emerald-200">
              Simple Real Estate Broker Manager
            </p>
          </div>
        </div>

        <div className="relative z-10 my-10 space-y-5 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 border border-white/15">
            <Sparkles className="h-3.5 w-3.5" />
            Built for Independent Brokers & Small Teams
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            One broker. One simple dashboard. All business in one place.
          </h1>
          <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed">
            Manage listings, buyer & tenant enquiries, smart property matching,
            site visits, and commission tracking — fast, mobile-first, and
            clutter-free.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-4 text-xs text-emerald-200/90">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> Isolated Broker Workspaces
          </span>
          <span className="flex items-center gap-1.5">
            <Building2 className="h-4 w-4" /> English & தமிழ் Ready
          </span>
        </div>
      </motion.div>

      {/* Right Auth Form */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={LUXURY_SPRING}
          className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/95 p-7 sm:p-8 shadow-xl shadow-slate-900/5"
        >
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
                  mode === m ? "text-teal-900" : "text-slate-500"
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
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Karthik Sundaram"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="GEN-Z Realty"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98401 23456"
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="broker@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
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
                className="w-full"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-xs font-bold text-teal-800 hover:bg-teal-100/70 transition-colors cursor-pointer"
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

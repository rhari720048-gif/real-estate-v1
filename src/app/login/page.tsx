"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Eye, EyeOff, Building2 } from "lucide-react";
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
  const [notice, setNotice] = useState("");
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
    if (submitting) return;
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
        setNotice("");
        setSubmitting(false);
        return;
      }

      if (mode === "register") {
        setMode("login");
        setPassword("");
        setError("");
        setNotice("Account created in database! Please sign in with your password.");
        setSubmitting(false);
        return;
      }

      await refreshBroker();
      router.replace("/dashboard");
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Minimal Architectural Panel */}
      <div className="relative hidden lg:flex flex-col justify-between bg-emerald-950 p-12 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
          alt="Modern Architecture"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-emerald-950/40" />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-emerald-950 font-bold text-xs">
            GZ
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">
            GEN-Z Broker
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight leading-snug text-white">
            One broker. One simple dashboard. All business in one place.
          </h1>
          <p className="text-sm text-stone-300 leading-relaxed">
            Manage property listings, buyer enquiries, property matching, site
            visits, and commissions without enterprise complexity.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-xs text-stone-400">
          <span className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5" />
            Simple Real Estate CRM
          </span>
          <span>English &amp; தமிழ்</span>
        </div>
      </div>

      {/* Right Clean Auth Form */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-12 bg-[#f8f9fb]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-[400px]"
        >
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs">
              GZ
            </div>
            <span className="text-sm font-semibold text-stone-900">
              GEN-Z Broker
            </span>
          </div>

          <div className="rounded-2xl border border-stone-200/90 bg-white p-7 shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-stone-900 tracking-tight">
                {mode === "login" ? "Sign in to your account" : "Create broker account"}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                {mode === "login"
                  ? "Enter your credentials to access your workspace."
                  : "Set up your personal broker dashboard."}
              </p>
            </div>

            {/* Segmented Control */}
            <div className="mb-6 grid grid-cols-2 rounded-lg bg-stone-100 p-1">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                  className={`relative rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    mode === m ? "text-stone-900" : "text-stone-500 hover:text-stone-700"
                  }`}
                >
                  {mode === m && (
                    <motion.div
                      layoutId="authTab"
                      transition={LUXURY_SPRING}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {mode === "register" && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-stone-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Karthik Sundaram"
                        className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-stone-700">
                          Business Name
                        </label>
                        <input
                          type="text"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-stone-700">
                          Phone
                        </label>
                        <input
                          type="text"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98401 23456"
                          className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@genzbroker.in"
                    className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 pr-9 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle password visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
                    >
                      {showPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {notice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
                {notice}
              </div>
            )}

            {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600 border border-red-200">
                    {error}
                  </p>
                )}

                <TactileButton
                  type="submit"
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting
                    ? "Signing in..."
                    : mode === "login"
                      ? "Sign In"
                      : "Create Account"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </TactileButton>
              </motion.form>
            </AnimatePresence>

            <div className="mt-5 border-t border-stone-100 pt-4">
              <TactileButton
                variant="secondary"
                onClick={fillDemo}
                className="w-full"
              >
                Use Demo Broker Account
              </TactileButton>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  BookmarkCheck,
  CheckCircle2,
  Home,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function OfflineExperience({
  onReconnect,
}: {
  onReconnect?: () => void;
}) {
  const [checking, setChecking] = useState(false);
  const [reconnected, setReconnected] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  const checkConnection = useCallback(async () => {
    if (checking) return;
    setChecking(true);
    setAttemptCount((c) => c + 1);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return;
      }

      // Probe an external internet endpoint (no-cors) so localhost doesn't falsely report online when Wi-Fi is off
      await fetch("https://www.gstatic.com/generate_204", {
        method: "HEAD",
        mode: "no-cors",
        cache: "no-store",
        signal: controller.signal,
      });

      const localRes = await fetch("/", {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal,
      });

      if (localRes.ok && navigator.onLine) {
        setReconnected(true);
        setTimeout(() => {
          onReconnect?.();
        }, 650);
      }
    } catch {
      // Still offline
    } finally {
      clearTimeout(timer);
      setChecking(false);
    }
  }, [checking, onReconnect]);

  return (
    <div className="relative min-h-screen bg-[#faf9f6] text-stone-900 flex flex-col justify-between overflow-hidden selection:bg-emerald-900 selection:text-white">
      {/* Subtle Drafting Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(214, 211, 209, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(214, 211, 209, 0.45) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top Bar */}
      <header className="relative z-10 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900 text-white font-bold text-xs">
            GZ
          </div>
          <span className="text-sm font-semibold text-stone-900">
            GEN-Z Realty
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
            reconnected
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-amber-200 bg-amber-50 text-amber-900"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              reconnected ? "bg-emerald-600" : "bg-amber-600 animate-pulse"
            }`}
          />
          {reconnected ? "Connection Restored" : "No Internet Connection"}
        </span>
      </header>

      {/* Main Card */}
      <main className="relative z-10 mx-auto w-full max-w-xl px-4 py-8 sm:px-6 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: LUXURY_EASE }}
          className="w-full rounded-3xl border border-stone-200/90 bg-white/95 backdrop-blur-md p-7 sm:p-11 shadow-[0_24px_64px_-20px_rgba(28,25,23,0.14)]"
        >
          {/* Animated Signal Radar */}
          <div className="relative mx-auto mb-7 flex h-28 w-28 items-center justify-center">
            {!reconnected && (
              <>
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-amber-400/45"
                  initial={{ scale: 0.65, opacity: 0.75 }}
                  animate={{ scale: 1.45, opacity: 0 }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.2,
                    ease: "easeOut",
                  }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-stone-300/60"
                  initial={{ scale: 0.65, opacity: 0.75 }}
                  animate={{ scale: 1.45, opacity: 0 }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.2,
                    delay: 1.1,
                    ease: "easeOut",
                  }}
                />
              </>
            )}

            <motion.div
              animate={
                reconnected
                  ? { scale: [0.9, 1.06, 1] }
                  : { y: [0, -4, 0] }
              }
              transition={
                reconnected
                  ? { duration: 0.4, ease: LUXURY_EASE }
                  : { repeat: Infinity, duration: 3.2, ease: "easeInOut" }
              }
              className={`relative flex h-20 w-20 items-center justify-center rounded-2xl border shadow-sm transition-colors ${
                reconnected
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-stone-200 bg-stone-50 text-stone-800"
              }`}
            >
              <AnimatePresence mode="wait">
                {reconnected ? (
                  <motion.div
                    key="online"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  >
                    <CheckCircle2 className="h-9 w-9 text-emerald-700" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="offline"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                  >
                    <WifiOff className="h-9 w-9 text-stone-700" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          <div className="space-y-2.5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
              {reconnected
                ? "You're back online!"
                : "Looks like you're offline."}
            </h1>
            <p className="mx-auto max-w-md text-sm text-stone-600 leading-relaxed">
              {reconnected
                ? "Re-syncing live property listings and broker updates now."
                : "Your internet connection dropped. Check your Wi-Fi or mobile data and tap retry — we'll restore your session automatically."}
            </p>
          </div>

          {/* Interactive Retry & Home Actions */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              onClick={checkConnection}
              disabled={checking || reconnected}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60 cursor-pointer transition-colors"
            >
              <RefreshCw
                className={`h-4 w-4 ${checking ? "animate-spin" : ""}`}
              />
              {checking
                ? "Checking Signal..."
                : reconnected
                ? "Reconnected"
                : "Retry Connection"}
            </motion.button>

            <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors"
              >
                <Home className="h-4 w-4 text-emerald-900" />
                Landing Page
              </Link>
            </motion.div>
          </div>

          {attemptCount > 0 && !reconnected && !checking && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-xs text-amber-800 tabular-nums"
            >
              Still unreachable (attempt #{attemptCount}). Waiting for network...
            </motion.p>
          )}

          {/* Local Shortlist Reassurance */}
          <div className="mt-7 rounded-2xl border border-stone-200/80 bg-stone-50/80 px-4 py-3 text-left flex items-start gap-3">
            <BookmarkCheck className="h-4 w-4 text-emerald-800 shrink-0 mt-0.5" />
            <p className="text-xs text-stone-600 leading-relaxed">
              <span className="font-semibold text-stone-800">
                Your shortlist is safe:
              </span>{" "}
              saved properties are stored locally on this device and will be
              ready as soon as your connection returns.
            </p>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 py-5 text-center text-xs text-stone-400">
        GEN-Z Simple Real Estate Broker Manager
      </footer>
    </div>
  );
}

export function OfflineWatcher() {
  const { toast } = useToast();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const sync = () => {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      setIsOffline(offline);
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    const handleOnline = () => {
      setIsOffline(false);
      toast("Back online! Connection restored.");
    };

    sync();
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [toast]);

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          key="offline-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] overflow-y-auto"
        >
          <OfflineExperience
            onReconnect={() => {
              setIsOffline(false);
              toast("Back online! Connection restored.");
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

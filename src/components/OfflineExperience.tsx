"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Home, RefreshCw, WifiOff } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const cardVariants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.42,
      ease: LUXURY_EASE,
      staggerChildren: 0.06,
      delayChildren: 0.06,
    },
  },
};

const childVariants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.34, ease: LUXURY_EASE },
  },
};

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
        }, 700);
      }
    } catch {
      // Still offline
    } finally {
      clearTimeout(timer);
      setChecking(false);
    }
  }, [checking, onReconnect]);

  const statusKey = reconnected
    ? "reconnected"
    : checking
    ? "checking"
    : "offline";

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 flex items-center justify-center px-4 py-10 selection:bg-emerald-900 selection:text-white">
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-sm rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 text-center shadow-[0_20px_50px_-20px_rgba(28,25,23,0.14)]"
      >
        {/* Minimal Dual-Ring Signal Radar */}
        <motion.div
          variants={childVariants}
          className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center"
        >
          <AnimatePresence>
            {!reconnected && (
              <>
                <motion.span
                  key="ring-1"
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border border-amber-400/55"
                  initial={{ scale: 0.68, opacity: 0.8 }}
                  animate={{ scale: 1.48, opacity: 0 }}
                  exit={{ opacity: 0, scale: 1.2 }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.1,
                    ease: "easeOut",
                  }}
                />
                <motion.span
                  key="ring-2"
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border border-stone-300/70"
                  initial={{ scale: 0.68, opacity: 0.7 }}
                  animate={{ scale: 1.48, opacity: 0 }}
                  exit={{ opacity: 0, scale: 1.2 }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.1,
                    delay: 1.05,
                    ease: "easeOut",
                  }}
                />
              </>
            )}
          </AnimatePresence>

          <motion.div
            animate={
              reconnected
                ? { scale: [0.92, 1.08, 1] }
                : checking
                ? { scale: [1, 0.96, 1] }
                : { y: [0, -3, 0] }
            }
            transition={
              reconnected
                ? { duration: 0.4, ease: LUXURY_EASE }
                : checking
                ? { repeat: Infinity, duration: 0.9, ease: "easeInOut" }
                : { repeat: Infinity, duration: 3, ease: "easeInOut" }
            }
            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-300 ${
              reconnected
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-stone-200 bg-stone-50 text-stone-700"
            }`}
          >
            <AnimatePresence mode="wait">
              {reconnected ? (
                <motion.div
                  key="online"
                  initial={{ scale: 0.4, rotate: -15, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 340, damping: 18 }}
                >
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                </motion.div>
              ) : (
                <motion.div
                  key="offline"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <WifiOff className="h-6 w-6 text-stone-700" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Animated Signal Bars */}
        <motion.div
          variants={childVariants}
          className="mb-3 flex items-end justify-center gap-1 h-3"
          aria-hidden="true"
        >
          {[0.45, 0.72, 1].map((heightRatio, idx) => (
            <motion.span
              key={idx}
              className={`w-1 rounded-full transition-colors duration-300 ${
                reconnected ? "bg-emerald-600" : "bg-amber-500/75"
              }`}
              style={{ height: `${heightRatio * 12}px` }}
              animate={
                reconnected
                  ? { scaleY: 1, opacity: 1 }
                  : checking
                  ? { scaleY: [0.4, 1, 0.4], opacity: [0.5, 1, 0.5] }
                  : { opacity: [0.3, 0.85, 0.3] }
              }
              transition={{
                repeat: reconnected ? 0 : Infinity,
                duration: checking ? 0.6 : 1.5,
                delay: idx * 0.16,
                ease: "easeInOut",
              }}
            />
          ))}
        </motion.div>

        {/* Smooth Crossfade Status Copy */}
        <AnimatePresence mode="wait">
          <motion.div
            key={statusKey}
            initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
          >
            <p
              className={`text-[11px] font-semibold uppercase tracking-widest mb-1 ${
                reconnected ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {reconnected
                ? "Connected"
                : checking
                ? "Checking Signal"
                : "No Internet"}
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-stone-900">
              {reconnected
                ? "You're back online"
                : checking
                ? "Testing connection..."
                : "You're offline"}
            </h1>
            <p className="mt-1.5 text-sm text-stone-500 leading-relaxed">
              {reconnected
                ? "Restoring your view now."
                : checking
                ? "Verifying network reachability."
                : "Check your connection and tap retry."}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Tactile Actions */}
        <motion.div
          variants={childVariants}
          className="mt-6 flex items-center justify-center gap-2.5"
        >
          <motion.button
            type="button"
            onClick={checkConnection}
            disabled={checking || reconnected}
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-medium text-white shadow-xs hover:bg-emerald-800 disabled:opacity-60 cursor-pointer transition-colors"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
            />
            {checking ? "Checking..." : reconnected ? "Reconnected" : "Retry"}
          </motion.button>

          <motion.div
            whileHover={{ y: -1.5 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {attemptCount > 0 && !reconnected && !checking && (
            <motion.p
              key={`attempt-${attemptCount}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-3 text-xs text-amber-700 tabular-nums"
            >
              Still offline (attempt #{attemptCount})
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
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
          initial={{ opacity: 0, scale: 0.985, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 0.985, filter: "blur(6px)" }}
          transition={{ duration: 0.3, ease: LUXURY_EASE }}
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

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Home, RefreshCw, WifiOff } from "lucide-react";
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
    <div className="min-h-screen bg-[#faf9f6] text-stone-900 flex items-center justify-center px-4 py-10 selection:bg-emerald-900 selection:text-white">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: LUXURY_EASE }}
        className="w-full max-w-sm rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 text-center shadow-[0_16px_44px_-18px_rgba(28,25,23,0.12)]"
      >
        {/* Minimal Animated Signal Radar */}
        <div className="relative mx-auto mb-5 flex h-18 w-18 items-center justify-center">
          {!reconnected && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border border-amber-400/50"
              initial={{ scale: 0.7, opacity: 0.75 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
            />
          )}

          <motion.div
            animate={reconnected ? { scale: [0.9, 1.06, 1] } : { y: [0, -3, 0] }}
            transition={
              reconnected
                ? { duration: 0.35, ease: LUXURY_EASE }
                : { repeat: Infinity, duration: 3, ease: "easeInOut" }
            }
            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors ${
              reconnected
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-stone-200 bg-stone-50 text-stone-700"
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
                  <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                </motion.div>
              ) : (
                <motion.div
                  key="offline"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  <WifiOff className="h-6 w-6 text-stone-700" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-1">
          {reconnected ? "Connected" : "No Internet"}
        </p>
        <h1 className="text-xl font-semibold tracking-tight text-stone-900">
          {reconnected ? "You're back online" : "You're offline"}
        </h1>
        <p className="mt-1.5 text-sm text-stone-500 leading-relaxed">
          {reconnected
            ? "Restoring your view now."
            : "Check your connection and tap retry."}
        </p>

        <div className="mt-6 flex items-center justify-center gap-2.5">
          <motion.button
            type="button"
            onClick={checkConnection}
            disabled={checking || reconnected}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`} />
            {checking ? "Checking..." : reconnected ? "Reconnected" : "Retry"}
          </motion.button>

          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
            >
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
          </motion.div>
        </div>

        {attemptCount > 0 && !reconnected && !checking && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-xs text-amber-700 tabular-nums"
          >
            Still offline (attempt #{attemptCount})
          </motion.p>
        )}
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

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
        }, 750);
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
    <div className="relative min-h-screen bg-[#faf9f6] text-stone-900 flex flex-col justify-between overflow-hidden selection:bg-emerald-900 selection:text-white">
      {/* Top Editorial Bar */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
        className="mx-auto w-full max-w-5xl px-6 pt-7 flex items-center justify-between text-xs tracking-[0.18em] uppercase text-stone-400"
      >
        <span className="text-stone-900 font-medium">GEN-Z Realty</span>
        <AnimatePresence mode="wait">
          <motion.span
            key={statusKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
            className={`tabular-nums font-medium ${
              reconnected
                ? "text-emerald-800"
                : checking
                ? "text-stone-700"
                : "text-amber-700"
            }`}
          >
            {reconnected
              ? "Signal Restored"
              : checking
              ? "Probing Network"
              : "Signal Lost"}
          </motion.span>
        </AnimatePresence>
      </motion.header>

      {/* Center Minimal Editorial Statement */}
      <main className="mx-auto w-full max-w-5xl px-6 my-auto py-12">
        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.h1
              key={statusKey}
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
              className="text-[clamp(2.5rem,7vw,5.25rem)] font-light tracking-[-0.04em] leading-[0.98] text-stone-900"
            >
              {reconnected ? (
                <>
                  Back <span className="text-emerald-800">online.</span>
                </>
              ) : checking ? (
                <>
                  Checking <span className="text-stone-400">signal…</span>
                </>
              ) : (
                <>
                  Connection <span className="text-stone-400">interrupted.</span>
                </>
              )}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Precision Sweep Hairline */}
        <div className="relative my-8 h-px w-full bg-stone-200 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: CINEMATIC_EASE }}
            className="h-full w-full bg-stone-900/20"
          />
          {checking && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "200%" }}
              transition={{
                repeat: Infinity,
                duration: 1.1,
                ease: "easeInOut",
              }}
              className="absolute inset-y-0 left-0 w-1/2 bg-emerald-800"
            />
          )}
          {reconnected && (
            <motion.div
              initial={{ scaleX: 0, originX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: CINEMATIC_EASE }}
              className="absolute inset-0 bg-emerald-700"
            />
          )}
        </div>

        {/* Asymmetric Action Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            <AnimatePresence mode="wait">
              <motion.p
                key={
                  reconnected
                    ? "online-sub"
                    : attemptCount > 0 && !checking
                    ? `retry-${attemptCount}`
                    : "default-sub"
                }
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
                className="text-sm text-stone-500 leading-relaxed max-w-md"
              >
                {reconnected
                  ? "Restoring live property listings and your workspace."
                  : attemptCount > 0 && !checking
                  ? `Still unreachable (attempt #${attemptCount}). Check your Wi-Fi or mobile data and try again.`
                  : "You appear to be offline. Reconnect to load live listings and submit enquiries."}
              </motion.p>
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25, ease: CINEMATIC_EASE }}
            className="md:col-span-5 flex flex-wrap md:justify-end items-center gap-3"
          >
            <motion.button
              type="button"
              onClick={checkConnection}
              disabled={checking || reconnected}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center gap-2 rounded-full bg-emerald-900 px-5 py-2.5 text-xs font-semibold tracking-wide text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer transition-colors"
            >
              <RotateCw
                className={`h-3.5 w-3.5 transition-transform duration-500 ${
                  checking ? "animate-spin" : "group-hover:rotate-90"
                }`}
              />
              {checking ? "Checking" : reconnected ? "Connected" : "Reconnect"}
            </motion.button>

            <motion.div whileTap={{ scale: 0.97 }}>
              <Link
                href="/"
                className="group inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-5 py-2.5 text-xs font-medium tracking-wide text-stone-700 hover:border-stone-900 hover:text-stone-900 transition-colors"
              >
                Return Home
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </main>

      <div className="mx-auto w-full max-w-5xl px-6 pb-6 text-[11px] tracking-widest uppercase text-stone-400">
        Offline Mode
      </div>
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
          initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.9 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)", opacity: 0.9 }}
          transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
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

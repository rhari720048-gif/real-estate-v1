"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const APPLE_ISLAND_SPRING = {
  type: "spring" as const,
  stiffness: 480,
  damping: 32,
  mass: 0.78,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "success") => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => dismiss(id), 3400);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Apple Dynamic Island / macOS HUD Top-Center Floating Pill */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[110] flex flex-col items-center gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              layout
              drag="y"
              dragConstraints={{ top: -48, bottom: 0 }}
              dragElastic={0.25}
              onDragEnd={(_, info) => {
                if (info.offset.y < -18 || info.velocity.y < -180) {
                  dismiss(item.id);
                }
              }}
              initial={{ opacity: 0, y: -22, scale: 0.78 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.85 }}
              transition={APPLE_ISLAND_SPRING}
              className="pointer-events-auto relative overflow-hidden flex items-center justify-between gap-3 rounded-full border border-white/15 bg-stone-950/90 backdrop-blur-2xl px-4 py-2.5 text-white shadow-[0_20px_48px_-12px_rgba(0,0,0,0.45)] cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <motion.div
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 520,
                    damping: 22,
                    delay: 0.05,
                  }}
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    item.type === "success"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : item.type === "error"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-white/15 text-stone-200"
                  }`}
                >
                  {item.type === "success" && (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  {item.type === "error" && (
                    <AlertCircle className="h-3.5 w-3.5" />
                  )}
                  {item.type === "info" && <Info className="h-3.5 w-3.5" />}
                </motion.div>
                <p className="text-[13px] font-medium tracking-[-0.01em] text-stone-50 truncate">
                  {item.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="flex h-5 w-5 items-center justify-center rounded-full text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer shrink-0 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>

              {/* Subtle Auto-Dismiss Progress Hairline */}
              <motion.div
                initial={{ scaleX: 1, originX: 0 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 3.35, ease: "linear" }}
                className={`absolute bottom-0 left-4 right-4 h-[1.5px] rounded-full ${
                  item.type === "success"
                    ? "bg-emerald-400/60"
                    : item.type === "error"
                    ? "bg-red-400/60"
                    : "bg-white/35"
                }`}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

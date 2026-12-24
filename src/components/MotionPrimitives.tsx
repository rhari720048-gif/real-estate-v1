"use client";

import { MotionConfig, motion, AnimatePresence } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export const LUXURY_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
  mass: 0.75,
};

export const DRAWER_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 34,
};

export const SMOOTH_EASE = [0.16, 1, 0.3, 1] as const;

export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function PageWrapper({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: SMOOTH_EASE }}
      className="space-y-6"
    >
      {children}
    </motion.div>
  );
}

export function SpringCard({
  children,
  className = "",
  delay = 0,
  onClick,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  onClick?: () => void;
  interactive?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay, ease: SMOOTH_EASE }}
      whileHover={onClick || interactive ? { y: -2 } : undefined}
      onClick={onClick}
      className={`rounded-xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition-colors ${
        onClick
          ? "cursor-pointer hover:border-stone-300 hover:bg-stone-50/40"
          : interactive
            ? "hover:border-stone-300"
            : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function TactileButton({
  children,
  className = "",
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const styles = {
    primary:
      "bg-emerald-900 text-white hover:bg-emerald-800 shadow-[0_1px_2px_rgba(6,78,59,0.18)]",
    secondary:
      "bg-white text-stone-700 border border-stone-200 hover:bg-stone-50 hover:text-stone-900 shadow-[0_1px_2px_rgba(28,25,23,0.04)]",
    ghost:
      "bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.975 }}
      transition={{ duration: 0.08 }}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[38px] ${styles[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

export function ModalShell({
  open,
  onClose,
  title,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const content = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-[4px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={LUXURY_SPRING}
            className={`relative z-10 w-full ${maxWidth} max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl`}
          >
            <div className="mb-5 flex items-center justify-between border-b border-stone-100 pb-3.5">
              <h3 className="text-base font-semibold text-stone-900">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(content, document.body);
}

export function DrawerShell({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const content = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-950/35 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={DRAWER_SPRING}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-stone-100 px-6 py-4">
              <div className="min-w-0 pr-4">
                <h3 className="text-base font-semibold text-stone-900 truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-xs text-stone-500 truncate mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(content, document.body);
}

export function SkeletonBlock({ className = "h-24" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-stone-200/70 bg-stone-100/80 ${className}`}
    >
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
      />
    </div>
  );
}

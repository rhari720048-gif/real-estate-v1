"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  LayoutDashboard,
  Building2,
  Users,
  MessageSquareMore,
  CalendarCheck2,
  BadgeIndianRupee,
  BarChart3,
  Settings,
  ArrowRight,
} from "lucide-react";

const COMMANDS = [
  { label: "Go to Dashboard", href: "/", icon: LayoutDashboard, group: "Navigate" },
  { label: "Properties", href: "/properties", icon: Building2, group: "Navigate" },
  { label: "Customers & Matching", href: "/customers", icon: Users, group: "Navigate" },
  { label: "Leads & Follow-ups", href: "/leads", icon: MessageSquareMore, group: "Navigate" },
  { label: "Site Visits", href: "/visits", icon: CalendarCheck2, group: "Navigate" },
  { label: "Deals & Commission", href: "/deals", icon: BadgeIndianRupee, group: "Navigate" },
  { label: "Simple Reports", href: "/reports", icon: BarChart3, group: "Navigate" },
  { label: "Settings", href: "/settings", icon: Settings, group: "Navigate" },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase().trim())
  );

  const run = (href: string) => {
    setQuery("");
    onClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            onClick={onClose}
            className="fixed inset-0 bg-neutral-950/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-neutral-100 px-4 py-3">
              <Search className="h-4 w-4 text-neutral-400 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to page..."
                className="w-full bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 outline-none"
              />
              <kbd className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs text-neutral-400">
                  No matching pages.
                </p>
              ) : (
                filtered.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.href}
                      type="button"
                      onClick={() => run(cmd.href)}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-neutral-400" />
                        {cmd.label}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-neutral-300" />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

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
  MapPin,
  Phone,
} from "lucide-react";
import { formatCompactINR } from "@/lib/format";

const COMMANDS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Properties", href: "/properties", icon: Building2 },
  { label: "Customers & Matching", href: "/customers", icon: Users },
  { label: "Leads & Follow-ups", href: "/leads", icon: MessageSquareMore },
  { label: "Site Visits", href: "/visits", icon: CalendarCheck2 },
  { label: "Deals & Commission", href: "/deals", icon: BadgeIndianRupee },
  { label: "Simple Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface LiveProperty {
  id: number;
  title: string;
  location: string;
  price: string;
}

interface LiveCustomer {
  id: number;
  name: string;
  phone: string;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [props, setProps] = useState<LiveProperty[]>([]);
  const [custs, setCusts] = useState<LiveCustomer[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    Promise.all([
      fetch("/api/properties").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/customers").then((r) => (r.ok ? r.json() : null)),
    ]).then(([pData, cData]) => {
      if (pData?.properties) setProps(pData.properties);
      if (cData?.customers) setCusts(cData.customers);
    });
  }, [open]);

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

  const q = query.toLowerCase().trim();
  const filteredPages = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(q)
  );
  const filteredProps = q
    ? props
        .filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];
  const filteredCusts = q
    ? custs
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];

  const run = (href: string) => {
    setQuery("");
    onClose();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            onClick={onClose}
            className="fixed inset-0 bg-emerald-950/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-stone-100 px-4 py-3">
              <Search className="h-4 w-4 text-stone-400 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, properties, or customers..."
                className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 outline-none"
              />
              <kbd className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-medium text-stone-400">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-2">
              {filteredProps.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Properties
                  </p>
                  {filteredProps.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => run("/properties")}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-emerald-50/70 hover:text-emerald-950 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Building2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{p.title}</span>
                      </span>
                      <span className="flex items-center gap-2 text-[11px] text-stone-400 shrink-0 ml-2 tabular-nums">
                        <MapPin className="h-3 w-3" /> {p.location} ·{" "}
                        <strong className="text-stone-700">
                          {formatCompactINR(p.price)}
                        </strong>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredCusts.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Customers
                  </p>
                  {filteredCusts.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => run("/customers")}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-emerald-50/70 hover:text-emerald-950 cursor-pointer transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-emerald-700" />
                        {c.name}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-stone-400 tabular-nums">
                        <Phone className="h-3 w-3" /> {c.phone}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredPages.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    Navigate
                  </p>
                  {filteredPages.map((cmd) => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={cmd.href}
                        type="button"
                        onClick={() => run(cmd.href)}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-stone-400" />
                          {cmd.label}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-stone-300" />
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredPages.length === 0 &&
                filteredProps.length === 0 &&
                filteredCusts.length === 0 && (
                  <p className="py-6 text-center text-xs text-stone-400">
                    No matching results.
                  </p>
                )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

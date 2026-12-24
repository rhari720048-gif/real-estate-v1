"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  Plus,
  Search,
  Phone,
  MapPin,
  SlidersHorizontal,
  Pencil,
  Trash2,
  CalendarCheck2,
  Home,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { CustomSelect } from "@/components/CustomSelect";
import { useBroker } from "@/context/BrokerContext";
import {
  DrawerShell,
  ModalShell,
  PageWrapper,
  SkeletonBlock,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";
import { formatCompactINR } from "@/lib/format";

interface Customer {
  id: number;
  name: string;
  phone: string;
  customerType: "buyer" | "seller" | "tenant";
  budgetMin: string | null;
  budgetMax: string | null;
  preferredLocation: string;
  preferredPropertyType: string;
  requirementNotes: string;
  leads?: Array<{ id: number; status: string }>;
}

interface MatchItem {
  property: {
    id: number;
    title: string;
    location: string;
    price: string;
    transactionType: string;
    propertyType: string;
  };
  matchScore: number;
  matchReasons: string[];
}

const inputClass =
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

export default function CustomersPage() {
  const router = useRouter();
  const { t } = useBroker();
  const { toast } = useToast();
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [matchOpen, setMatchOpen] = useState(false);
  const [matchCustomer, setMatchCustomer] = useState<Customer | null>(null);
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchPhase, setMatchPhase] = useState(0);
  const [navigatingVisit, setNavigatingVisit] = useState<{
    propertyTitle: string;
  } | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerType, setCustomerType] =
    useState<Customer["customerType"]>("buyer");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("");
  const [preferredPropertyType, setPreferredPropertyType] = useState("");
  const [requirementNotes, setRequirementNotes] = useState("");

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter !== "all") params.set("customerType", typeFilter);

    const res = await fetch(`/api/customers?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      setItems(data.customers);
    }
    setLoading(false);
  }, [search, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 200);
    const goToScheduleVisit = (propertyId: number, propertyTitle: string) => {
    setNavigatingVisit({ propertyTitle });
    setMatchOpen(false);
    setTimeout(() => {
      router.push(
        `/visits?new=1&customerId=${matchCustomer?.id ?? ""}&propertyId=${propertyId}`
      );
    }, 360);
  };

  return () => clearTimeout(timer);
  }, [loadCustomers]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("new") === "1") {
        openCreate();
      }
    }
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setPhone("");
    setCustomerType("buyer");
    setBudgetMin("");
    setBudgetMax("");
    setPreferredLocation("");
    setPreferredPropertyType("");
    setRequirementNotes("");
    setError("");
    setFormOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone);
    setCustomerType(c.customerType);
    setBudgetMin(c.budgetMin ? String(Number(c.budgetMin)) : "");
    setBudgetMax(c.budgetMax ? String(Number(c.budgetMax)) : "");
    setPreferredLocation(c.preferredLocation);
    setPreferredPropertyType(c.preferredPropertyType);
    setRequirementNotes(c.requirementNotes);
    setError("");
    setFormOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");

    const payload = {
      name,
      phone,
      customerType,
      budgetMin: budgetMin ? Number(budgetMin) : null,
      budgetMax: budgetMax ? Number(budgetMax) : null,
      preferredLocation,
      preferredPropertyType,
      requirementNotes,
    };

    const url = editing ? `/api/customers/${editing.id}` : "/api/customers";
    const method = editing ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to save customer");
        toast(d.error ?? "Failed to save customer", "error");
        return;
      }

      toast(editing ? "Customer updated" : "Customer saved");
      setFormOpen(false);
      await loadCustomers();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (busyId === id) return;
    if (!window.confirm(t.customers.deleteConfirm)) return;
    setBusyId(id);
    try {
      await fetch(`/api/customers/${id}`, { method: "DELETE" });
      toast("Customer deleted", "info");
      await loadCustomers();
    } finally {
      setBusyId(null);
    }
  };

  const openMatching = async (c: Customer) => {
    setMatchCustomer(c);
    setMatchOpen(true);
    setMatchLoading(true);
    setMatchPhase(0);
    setMatches([]);

    const t1 = setTimeout(() => setMatchPhase(1), 420);
    const t2 = setTimeout(() => setMatchPhase(2), 860);

    try {
      const [res] = await Promise.all([
        fetch(`/api/matching?customerId=${c.id}`, { cache: "no-store" }),
        new Promise((resolve) => setTimeout(resolve, 1320)),
      ]);
      if (res.ok) {
        const d = await res.json();
        setMatches(d.matches);
      }
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setMatchLoading(false);
    }
  };

  const goToScheduleVisit = (propertyId: number, propertyTitle: string) => {
    setNavigatingVisit({ propertyTitle });
    setMatchOpen(false);
    setTimeout(() => {
      router.push(
        `/visits?new=1&customerId=${matchCustomer?.id ?? ""}&propertyId=${propertyId}`
      );
    }, 360);
  };

  return (
    <AppShell>
      <PageWrapper>
        <PageHeader
          title={t.customers.title}
          subtitle={t.customers.subtitle}
          action={
            <TactileButton onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              {t.customers.add}
            </TactileButton>
          }
        />

        <SpringCard className="p-3.5">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.customers.searchPlaceholder}
                className="w-full rounded-lg border border-stone-200 bg-stone-50/70 pl-9 pr-3.5 py-2 text-xs text-stone-900 outline-none focus:border-emerald-800 focus:bg-white"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "buyer", "tenant", "seller"] as const).map((tp) => (
                <button
                  key={tp}
                  type="button"
                  onClick={() => setTypeFilter(tp)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                    typeFilter === tp
                      ? "bg-emerald-900 text-white"
                      : "bg-stone-100 text-stone-600 hover:bg-stone-200/70"
                  }`}
                >
                  {tp}
                </button>
              ))}
            </div>
          </div>
        </SpringCard>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} className="h-44" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-3 text-xs font-medium text-stone-500">
              {t.customers.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((c, idx) => (
              <SpringCard key={c.id} delay={idx * 0.03} className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-stone-900">
                        {c.name}
                      </h3>
                      <span className="rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium uppercase text-stone-600">
                        {c.customerType}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-600 tabular-nums">
                      <Phone className="h-3.5 w-3.5 text-stone-400" />
                      {c.phone}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      aria-label="Edit customer"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleDelete(c.id)}
                      aria-label="Delete customer"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-stone-500 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-stone-500">
                  {c.preferredLocation && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-stone-400" />
                      {c.preferredLocation}
                    </span>
                  )}
                  {(c.budgetMin || c.budgetMax) && (
                    <span className="font-medium text-stone-800 tabular-nums">
                      Budget: {c.budgetMin ? formatCompactINR(c.budgetMin) : "0"}{" "}
                      – {c.budgetMax ? formatCompactINR(c.budgetMax) : "Any"}
                    </span>
                  )}
                </div>

                {c.requirementNotes && (
                  <p className="mt-2.5 text-xs text-stone-500 line-clamp-2">
                    {c.requirementNotes}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="text-[11px] text-stone-400 tabular-nums">
                    {c.leads?.length ?? 0} linked lead(s)
                  </span>
                  <TactileButton
                    variant="secondary"
                    onClick={() => openMatching(c)}
                    className="!min-h-[32px] !px-2.5 !py-1 !text-xs"
                  >
                    <SlidersHorizontal className="h-3 w-3 text-stone-500" />
                    {t.customers.matchProperties}
                  </TactileButton>
                </div>
              </SpringCard>
            ))}
          </div>
        )}

        {/* Add/Edit Customer Modal */}
        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={editing ? "Edit Customer" : t.customers.add}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Phone *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Customer Type
                </label>
                <CustomSelect
                  value={customerType}
                  onChange={(v) =>
                    setCustomerType(v as Customer["customerType"])
                  }
                  options={[
                    { value: "buyer", label: "Buyer" },
                    { value: "tenant", label: "Tenant" },
                    { value: "seller", label: "Seller" },
                  ]}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Preferred Property Type
                </label>
                <CustomSelect
                  value={preferredPropertyType}
                  onChange={(v) => setPreferredPropertyType(v)}
                  options={[
                    { value: "", label: "Any" },
                    { value: "apartment", label: "Apartment" },
                    { value: "villa", label: "Villa" },
                    { value: "house", label: "House" },
                    { value: "plot", label: "Plot" },
                    { value: "commercial", label: "Commercial" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Min Budget (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
                  Max Budget (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Preferred Location
              </label>
              <input
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                placeholder="Anna Nagar, OMR, ECR..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Requirement Notes
              </label>
              <textarea
                rows={3}
                value={requirementNotes}
                onChange={(e) => setRequirementNotes(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <TactileButton
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                {t.common.cancel}
              </TactileButton>
              <TactileButton type="submit" disabled={saving}>
                {saving ? "Saving..." : t.common.save}
              </TactileButton>
            </div>
          </form>
        </ModalShell>

        {/* Property Matching Drawer */}
        <DrawerShell
          open={matchOpen}
          onClose={() => setMatchOpen(false)}
          title={t.customers.matchingTitle}
          subtitle={matchCustomer?.name}
        >
          <AnimatePresence mode="wait">
            {matchLoading ? (
              <motion.div
                key="matching-loader"
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(4px)" }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-2xl bg-[#0c1411] p-7 text-white shadow-xl"
              >
                {/* Architectural Radar & Sweep */}
                <div className="relative mx-auto mb-6 flex h-32 w-32 items-center justify-center">
                  {/* Outer Precision Rings */}
                  <div className="absolute inset-0 rounded-full border border-emerald-500/20" />
                  <div className="absolute inset-4 rounded-full border border-emerald-400/25 border-dashed" />
                  <div className="absolute inset-9 rounded-full border border-emerald-300/30" />

                  {/* Rotating Conic Radar Beam */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                    className="absolute inset-0 rounded-full"
                    style={{
                      background:
                        "conic-gradient(from 0deg, rgba(16,185,129,0.38) 0deg, rgba(16,185,129,0.08) 55deg, transparent 110deg)",
                    }}
                  />

                  {/* Expanding Pulse */}
                  <motion.span
                    animate={{ scale: [0.45, 1.05], opacity: [0.7, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6, ease: "easeOut" }}
                    className="absolute inset-0 rounded-full border border-emerald-400/60"
                  />

                  {/* Center Home Emblem */}
                  <motion.div
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                    className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-950/90 text-emerald-300 shadow-lg"
                  >
                    <Home className="h-5 w-5" />
                  </motion.div>
                </div>

                {/* Masked Step Ticker */}
                <div className="text-center space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-400">
                    Smart Property Engine
                  </p>
                  <div className="h-6 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={matchPhase}
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-80%", opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="text-sm font-medium text-white"
                      >
                        {matchPhase === 0
                          ? "01 · Analyzing budget & transaction fit"
                          : matchPhase === 1
                          ? "02 · Scanning preferred micro-locations"
                          : "03 · Ranking your highest-fit homes"}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <p className="text-xs text-stone-400">
                    Curating listings for {matchCustomer?.name}
                  </p>
                </div>

                {/* Bottom Precision Sweep Line */}
                <div className="mt-6 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: "200%" }}
                    transition={{ repeat: Infinity, duration: 1.15, ease: "easeInOut" }}
                    className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
                  />
                </div>
              </motion.div>
            ) : matches.length === 0 ? (
              <motion.div
                key="no-matches"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-8 text-center space-y-1.5"
              >
                <p className="text-sm font-medium text-stone-800">
                  {t.customers.noMatches}
                </p>
                <p className="text-xs text-stone-500">
                  Try adjusting budget or preferred location for {matchCustomer?.name}.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="match-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="space-y-3"
              >
                {/* Curated Summary Header */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-2.5"
                >
                  <span className="text-xs font-medium text-emerald-950">
                    {matches.length} Curated Match{matches.length > 1 ? "es" : ""} Found
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-800 tabular-nums">
                    Top Fit · {matches[0]?.matchScore}%
                  </span>
                </motion.div>

                {matches.map((m, idx) => {
                  const isTop = idx === 0;
                  const radius = 17;
                  const circumference = 2 * Math.PI * radius;
                  const strokeOffset =
                    circumference - (m.matchScore / 100) * circumference;

                  const goToScheduleVisit = (propertyId: number, propertyTitle: string) => {
    setNavigatingVisit({ propertyTitle });
    setMatchOpen(false);
    setTimeout(() => {
      router.push(
        `/visits?new=1&customerId=${matchCustomer?.id ?? ""}&propertyId=${propertyId}`
      );
    }, 360);
  };

  return (
                    <motion.div
                      key={m.property.id}
                      initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      whileHover={{ y: -2 }}
                      transition={{
                        duration: 0.38,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`group rounded-2xl border p-4 transition-shadow ${
                        isTop
                          ? "border-emerald-300/90 bg-white shadow-[0_12px_30px_-12px_rgba(6,78,59,0.18)]"
                          : "border-stone-200 bg-white hover:shadow-sm"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          {isTop && (
                            <span className="mb-1 inline-block rounded-md bg-emerald-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                              Best Match
                            </span>
                          )}
                          <h4 className="text-sm font-semibold text-stone-900 truncate">
                            {m.property.title}
                          </h4>
                          <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                            {m.property.location} ·{" "}
                            <span className="font-semibold text-stone-900">
                              {formatCompactINR(m.property.price)}
                            </span>
                          </p>
                        </div>

                        {/* Animated Circular Match Score Ring */}
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                          <svg className="h-11 w-11 -rotate-90" viewBox="0 0 42 42">
                            <circle
                              cx="21"
                              cy="21"
                              r={radius}
                              fill="none"
                              stroke="#e7e5e4"
                              strokeWidth="3"
                            />
                            <motion.circle
                              cx="21"
                              cy="21"
                              r={radius}
                              fill="none"
                              stroke={isTop ? "#065f46" : "#10b981"}
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              initial={{ strokeDashoffset: circumference }}
                              animate={{ strokeDashoffset: strokeOffset }}
                              transition={{
                                duration: 0.85,
                                delay: 0.15 + idx * 0.08,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                            />
                          </svg>
                          <span className="absolute text-[10px] font-bold text-stone-900 tabular-nums">
                            {m.matchScore}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                        <div className="flex flex-wrap gap-1.5">
                          {m.matchReasons.map((r) => (
                            <span
                              key={r}
                              className="rounded-md border border-stone-200/90 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-600"
                            >
                              ✓ {r}
                            </span>
                          ))}
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() =>
                            goToScheduleVisit(m.property.id, m.property.title)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-900/5 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-900 hover:text-white cursor-pointer transition-colors"
                        >
                          <CalendarCheck2 className="h-3.5 w-3.5" />
                          Schedule Visit →
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </DrawerShell>

        {/* Cinematic Page Handoff Curtain to /visits */}
        <AnimatePresence>
          {navigatingVisit && (
            <motion.div
              key="visit-handoff"
              initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.95 }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#0c1411] px-6 text-center text-white"
            >
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.25 }}
                className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-400"
              >
                Preparing Site Visit
              </motion.p>
              <motion.h3
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.28 }}
                className="mt-2 text-xl sm:text-2xl font-light tracking-tight text-white max-w-md truncate"
              >
                {navigatingVisit.propertyTitle}
              </motion.h3>
              <div className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full bg-emerald-400"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </PageWrapper>
    </AppShell>
  );
}

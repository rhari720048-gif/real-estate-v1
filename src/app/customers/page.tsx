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
  const [quickVisitPropId, setQuickVisitPropId] = useState<number | null>(null);
  const [quickDate, setQuickDate] = useState("");
  const [quickTime, setQuickTime] = useState("10:30");
  const [quickSaving, setQuickSaving] = useState(false);
  const [scheduledPropIds, setScheduledPropIds] = useState<number[]>([]);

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
    setMatches([]);
    setQuickVisitPropId(null);
    setScheduledPropIds([]);
    setQuickDate(new Date().toISOString().split("T")[0]);

    try {
      const [res] = await Promise.all([
        fetch(`/api/matching?customerId=${c.id}`, { cache: "no-store" }),
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]);
      if (res.ok) {
        const d = await res.json();
        setMatches(d.matches);
      }
    } finally {
      setMatchLoading(false);
    }
  };

  const submitQuickVisit = async (propertyId: number) => {
    if (!matchCustomer || quickSaving || !quickDate) return;
    setQuickSaving(true);
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: matchCustomer.id,
          propertyId,
          visitDate: quickDate,
          visitTime: quickTime,
          notes: "Scheduled from Smart Property Match",
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast(d.error ?? "Could not schedule visit", "error");
        return;
      }
      setScheduledPropIds((prev) => [...prev, propertyId]);
      setQuickVisitPropId(null);
      toast("Site visit scheduled!");
    } finally {
      setQuickSaving(false);
    }
  };

  const goToScheduleVisit = (propertyId: number) => {
    setMatchOpen(false);
    router.push(
      `/visits?new=1&customerId=${matchCustomer?.id ?? ""}&propertyId=${propertyId}`
    );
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="space-y-3"
              >
                <p className="text-xs font-medium text-stone-500">
                  Scoring properties for {matchCustomer?.name}...
                </p>
                <SkeletonBlock className="h-28" />
                <SkeletonBlock className="h-28" />
                <SkeletonBlock className="h-28" />
              </motion.div>
            ) : matches.length === 0 ? (
              <motion.div
                key="no-matches"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24 }}
                className="rounded-xl border border-stone-200 bg-stone-50 p-6 text-center space-y-1.5"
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
                transition={{ duration: 0.2 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-stone-50 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-stone-700">
                    {matches.length} Match{matches.length > 1 ? "es" : ""} Ranked
                  </span>
                  <span className="font-semibold text-emerald-800 tabular-nums">
                    Best Fit · {matches[0]?.matchScore}%
                  </span>
                </div>

                {matches.map((m, idx) => {
                  const isTop = idx === 0;
                  const isQuickOpen = quickVisitPropId === m.property.id;
                  const isScheduled = scheduledPropIds.includes(m.property.id);

                  return (
                    <motion.div
                      key={m.property.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.26,
                        delay: idx * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`rounded-xl border p-4 transition-colors ${
                        isTop
                          ? "border-emerald-300 bg-white shadow-sm"
                          : "border-stone-200 bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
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
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${
                            isTop
                              ? "bg-emerald-900 text-white"
                              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {m.matchScore}% Match
                        </span>
                      </div>

                      {/* Animated Horizontal Fit Bar */}
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                        <motion.div
                          initial={{ scaleX: 0, originX: 0 }}
                          animate={{ scaleX: m.matchScore / 100 }}
                          transition={{
                            duration: 0.55,
                            delay: 0.1 + idx * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`h-full w-full rounded-full ${
                            isTop ? "bg-emerald-900" : "bg-emerald-600"
                          }`}
                        />
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {m.matchReasons.map((r) => (
                          <span
                            key={r}
                            className="rounded-md border border-stone-200/90 bg-stone-50 px-2 py-0.5 text-[11px] font-medium text-stone-600"
                          >
                            ✓ {r}
                          </span>
                        ))}
                      </div>

                      {/* Interactive Workflow Actions */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                        {isScheduled ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                            ✓ Visit Scheduled
                          </span>
                        ) : (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() =>
                              setQuickVisitPropId(isQuickOpen ? null : m.property.id)
                            }
                            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                              isQuickOpen
                                ? "bg-stone-200 text-stone-800"
                                : "bg-emerald-900 text-white hover:bg-emerald-800"
                            }`}
                          >
                            <CalendarCheck2 className="h-3.5 w-3.5" />
                            {isQuickOpen ? "Close" : "Quick Schedule"}
                          </motion.button>
                        )}

                        <button
                          type="button"
                          onClick={() => goToScheduleVisit(m.property.id)}
                          className="text-[11px] font-medium text-stone-600 hover:text-emerald-900 cursor-pointer transition-colors"
                        >
                          Open in Visits →
                        </button>
                      </div>

                      {/* Inline Quick Schedule Drawer */}
                      <AnimatePresence>
                        {isQuickOpen && !isScheduled && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-stone-50 p-2.5">
                              <input
                                type="date"
                                value={quickDate}
                                onChange={(e) => setQuickDate(e.target.value)}
                                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 outline-none focus:border-emerald-800"
                              />
                              <input
                                type="time"
                                value={quickTime}
                                onChange={(e) => setQuickTime(e.target.value)}
                                className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 outline-none focus:border-emerald-800"
                              />
                              <button
                                type="button"
                                disabled={quickSaving || !quickDate}
                                onClick={() => submitQuickVisit(m.property.id)}
                                className="col-span-2 rounded-lg bg-emerald-900 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer transition-colors"
                              >
                                {quickSaving ? "Scheduling..." : "Confirm Site Visit"}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </DrawerShell>
      </PageWrapper>
    </AppShell>
  );
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CalendarCheck2,
  Plus,
  Clock,
  Check,
  X,
  MapPin,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { useBroker } from "@/context/BrokerContext";
import {
  ModalShell,
  PageWrapper,
  SkeletonBlock,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";
import { formatDate } from "@/lib/format";

interface Visit {
  id: number;
  customerId: number;
  propertyId: number;
  visitDate: string;
  visitTime: string;
  status: "scheduled" | "completed" | "cancelled";
  notes: string;
  customerName: string;
  customerPhone: string;
  propertyTitle: string;
  propertyLocation: string;
}

interface OptionItem {
  id: number;
  name?: string;
  title?: string;
}

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

export default function VisitsPage() {
  const { t } = useBroker();
  const { toast } = useToast();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [customers, setCustomers] = useState<OptionItem[]>([]);
  const [properties, setProperties] = useState<OptionItem[]>([]);
  const [tab, setTab] = useState<"upcoming" | "completed">("upcoming");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "tomorrow" | "week">("all");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:30");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const [vRes, cRes, pRes] = await Promise.all([
      fetch("/api/visits", { cache: "no-store" }),
      fetch("/api/customers", { cache: "no-store" }),
      fetch("/api/properties", { cache: "no-store" }),
    ]);
    if (vRes.ok) setVisits((await vRes.json()).visits);
    if (cRes.ok) setCustomers((await cRes.json()).customers);
    if (pRes.ok) setProperties((await pRes.json()).properties);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: Number(customerId),
          propertyId: Number(propertyId),
          visitDate,
          visitTime,
          notes,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to schedule visit");
        toast(d.error ?? "Failed to schedule visit", "error");
        return;
      }
      toast("Site visit scheduled");
      setFormOpen(false);
      setNotes("");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: number, status: Visit["status"]) => {
    if (busyId === id) return;
    setBusyId(id);
    try {
      await fetch(`/api/visits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      toast(`Visit marked ${status}`);
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const weekStr = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];

  const filtered = visits.filter((v) => {
    if (tab === "completed") return v.status !== "scheduled";
    if (v.status !== "scheduled") return false;
    if (dateFilter === "today") return v.visitDate === todayStr;
    if (dateFilter === "tomorrow") return v.visitDate === tomorrowStr;
    if (dateFilter === "week") return v.visitDate >= todayStr && v.visitDate <= weekStr;
    return true;
  });

  const statusDot = (s: Visit["status"]) => {
    if (s === "completed") return "bg-emerald-500";
    if (s === "scheduled") return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <AppShell>
      <PageWrapper>
        <PageHeader
          title={t.visits.title}
          subtitle={t.visits.subtitle}
          action={
            <TactileButton
              onClick={() => {
                setError("");
                setFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              {t.visits.add}
            </TactileButton>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            {(["upcoming", "completed"] as const).map((tb) => (
              <button
                key={tb}
                type="button"
                onClick={() => setTab(tb)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  tab === tb
                    ? "bg-emerald-900 text-white"
                    : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50"
                }`}
              >
                {tb === "upcoming" ? t.visits.upcoming : t.visits.completed}
              </button>
            ))}
          </div>

          {tab === "upcoming" && (
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "All Upcoming" },
                  { id: "today", label: "Today" },
                  { id: "tomorrow", label: "Tomorrow" },
                  { id: "week", label: "This Week" },
                ] as const
              ).map((df) => (
                <button
                  key={df.id}
                  type="button"
                  onClick={() => setDateFilter(df.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    dateFilter === df.id
                      ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                      : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-50"
                  }`}
                >
                  {df.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <SkeletonBlock key={i} className="h-24" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <CalendarCheck2 className="mx-auto h-8 w-8 text-neutral-300" />
            <p className="mt-3 text-xs font-medium text-neutral-500">
              {t.visits.empty}
            </p>
          </SpringCard>
        ) : (
          <SpringCard className="divide-y divide-neutral-100 overflow-hidden">
            {filtered.map((v) => (
              <div
                key={v.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-5 hover:bg-neutral-50/50 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {v.customerName}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium capitalize text-neutral-700">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusDot(
                          v.status
                        )}`}
                      />
                      {v.status}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-neutral-700">
                    {v.propertyTitle}
                  </p>
                  <p className="text-xs text-neutral-500 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                    {v.propertyLocation}
                  </p>
                  {v.notes && (
                    <p className="text-xs text-neutral-500 pt-0.5">{v.notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="text-right tabular-nums">
                    <p className="text-xs font-medium text-neutral-900">
                      {formatDate(v.visitDate)}
                    </p>
                    <p className="text-[11px] text-neutral-500 flex items-center justify-end gap-1 mt-0.5">
                      <Clock className="h-3 w-3" /> {v.visitTime}
                    </p>
                  </div>

                  {v.status === "scheduled" && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() => updateStatus(v.id, "completed")}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-neutral-900 px-2.5 text-xs font-medium text-white hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3 w-3" />
                        {t.visits.markCompleted}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === v.id}
                        onClick={() => updateStatus(v.id, "cancelled")}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-600 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                      >
                        <X className="h-3 w-3" />
                        {t.visits.cancel}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </SpringCard>
        )}

        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.visits.add}
        >
          <form onSubmit={handleSchedule} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Customer *
              </label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Property *
              </label>
              <select
                required
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select property...</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Time *
                </label>
                <input
                  type="time"
                  required
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
      </PageWrapper>
    </AppShell>
  );
}

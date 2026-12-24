"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CalendarCheck2,
  Plus,
  Clock,
  Check,
  X,
  MapPin,
  PhoneCall,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { CustomSelect } from "@/components/CustomSelect";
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
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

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
  const [fromMatch, setFromMatch] = useState(false);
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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const cid = sp.get("customerId");
      const pid = sp.get("propertyId");
      if (cid) setCustomerId(cid);
      if (pid) setPropertyId(pid);
      if (sp.get("new") === "1") {
        setVisitDate(new Date().toISOString().split("T")[0]);
        if (cid && pid) setFromMatch(true);
        const timer = setTimeout(() => setFormOpen(true), 180);
        return () => clearTimeout(timer);
      }
    }
  }, []);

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
            <CalendarCheck2 className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-3 text-xs font-medium text-stone-500">
              {t.visits.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="space-y-3">
            {filtered.map((v, idx) => {
              const dObj = new Date(v.visitDate + "T00:00:00");
              const dayNum = Number.isNaN(dObj.getTime()) ? "—" : dObj.getDate();
              const monthShort = Number.isNaN(dObj.getTime())
                ? ""
                : dObj.toLocaleDateString("en-IN", { month: "short" });

              return (
                <SpringCard
                  key={v.id}
                  delay={idx * 0.045}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-5"
                >
                  <div className="flex items-start gap-4">
                    {/* Calendar Date Badge (Day / Month) */}
                    <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50/70 text-emerald-950 tabular-nums">
                      <span className="text-base font-bold leading-tight">
                        {dayNum}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                        {monthShort}
                      </span>
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-stone-900">
                          {v.customerName}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium capitalize text-stone-700">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusDot(
                              v.status
                            )}`}
                          />
                          {v.status}
                        </span>
                        <span className="text-xs font-medium text-stone-500 flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3 text-stone-400" />{" "}
                          {formatDate(v.visitDate)} · {v.visitTime}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-emerald-900">
                        {v.propertyTitle}
                      </p>
                      <p className="text-xs text-stone-500 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-stone-400" />
                        {v.propertyLocation}
                      </p>
                      {v.notes && (
                        <p className="text-xs text-stone-500 pt-0.5">
                          {v.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pl-4">
                    <a
                      href={`tel:${v.customerPhone}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                    >
                      <PhoneCall className="h-3 w-3 text-emerald-800" />
                      Call
                    </a>

                    {v.status === "scheduled" && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() => updateStatus(v.id, "completed")}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-900 px-2.5 text-xs font-medium text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          {t.visits.markCompleted}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === v.id}
                          onClick={() => updateStatus(v.id, "cancelled")}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-600 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                        >
                          <X className="h-3 w-3" />
                          {t.visits.cancel}
                        </button>
                      </>
                    )}
                  </div>
                </SpringCard>
              );
            })}
          </div>
        )}

        <ModalShell
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setFromMatch(false);
          }}
          title={t.visits.add}
        >
          <form onSubmit={handleSchedule} className="space-y-4">
            {fromMatch && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-medium text-emerald-900">
                <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                Pre-filled from Smart Property Match
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Customer *
              </label>
              <CustomSelect
                required
                value={customerId}
                onChange={setCustomerId}
                placeholder="Select customer..."
                options={customers.map((c) => ({
                  value: String(c.id),
                  label: c.name ?? "",
                }))}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
                Property *
              </label>
              <CustomSelect
                required
                value={propertyId}
                onChange={setPropertyId}
                placeholder="Select property..."
                options={properties.map((p) => ({
                  value: String(p.id),
                  label: p.title ?? "",
                }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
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

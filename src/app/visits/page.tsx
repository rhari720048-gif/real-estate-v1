"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  CalendarCheck2,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import {
  ModalShell,
  PageWrapper,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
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

export default function VisitsPage() {
  const { t } = useBroker();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [customers, setCustomers] = useState<OptionItem[]>([]);
  const [properties, setProperties] = useState<OptionItem[]>([]);
  const [tab, setTab] = useState<"upcoming" | "completed">("upcoming");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:30");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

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
    setSaving(true);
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
    setSaving(false);
    if (res.ok) {
      setFormOpen(false);
      setNotes("");
      loadData();
    }
  };

  const updateStatus = async (id: number, status: Visit["status"]) => {
    await fetch(`/api/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    loadData();
  };

  const filtered = visits.filter((v) =>
    tab === "upcoming" ? v.status === "scheduled" : v.status !== "scheduled"
  );

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {t.visits.title}
            </h1>
            <p className="text-sm text-slate-500">{t.visits.subtitle}</p>
          </div>
          <TactileButton onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            {t.visits.add}
          </TactileButton>
        </div>

        <div className="flex gap-2">
          {(["upcoming", "completed"] as const).map((tb) => (
            <button
              key={tb}
              type="button"
              onClick={() => setTab(tb)}
              className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition-colors ${
                tab === tb
                  ? "bg-teal-700 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tb === "upcoming" ? t.visits.upcoming : t.visits.completed}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <CalendarCheck2 className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              {t.visits.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="space-y-3">
            {filtered.map((v, idx) => (
              <SpringCard key={v.id} delay={idx * 0.04} className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {v.customerName}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          v.status === "scheduled"
                            ? "bg-indigo-100 text-indigo-800"
                            : v.status === "completed"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {v.status}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-teal-800">
                      {v.propertyTitle}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {v.propertyLocation}
                    </p>
                    {v.notes && (
                      <p className="text-xs text-slate-500 pt-1">{v.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-900">
                        {formatDate(v.visitDate)}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center justify-end gap-1">
                        <Clock className="h-3 w-3" /> {v.visitTime}
                      </p>
                    </div>

                    {v.status === "scheduled" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateStatus(v.id, "completed")}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.visits.markCompleted}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(v.id, "cancelled")}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          {t.visits.cancel}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </SpringCard>
            ))}
          </div>
        )}

        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.visits.add}
        >
          <form onSubmit={handleSchedule} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Customer *
              </label>
              <select
                required
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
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
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Property *
              </label>
              <select
                required
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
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
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Time *
                </label>
                <input
                  type="time"
                  required
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <TactileButton
                variant="secondary"
                onClick={() => setFormOpen(false)}
              >
                {t.common.cancel}
              </TactileButton>
              <TactileButton type="submit" disabled={saving}>
                {saving ? "..." : t.common.save}
              </TactileButton>
            </div>
          </form>
        </ModalShell>
      </PageWrapper>
    </AppShell>
  );
}

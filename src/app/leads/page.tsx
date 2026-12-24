"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  MessageSquareMore,
  Plus,
  Calendar,
  Phone,
  Trash2,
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

interface Lead {
  id: number;
  customerId: number;
  propertyId: number | null;
  enquiryDate: string;
  source: "phone" | "whatsapp" | "website" | "referral" | "other";
  status:
    | "new"
    | "contacted"
    | "interested"
    | "visit_scheduled"
    | "closed"
    | "lost";
  notes: string;
  nextFollowupDate: string | null;
  customerName: string;
  customerPhone: string;
  propertyTitle: string | null;
}

interface SimpleOption {
  id: number;
  name?: string;
  title?: string;
}

export default function LeadsPage() {
  const { t } = useBroker();
  const [items, setItems] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<SimpleOption[]>([]);
  const [properties, setProperties] = useState<SimpleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [source, setSource] = useState<Lead["source"]>("phone");
  const [status, setStatus] = useState<Lead["status"]>("new");
  const [nextFollowupDate, setNextFollowupDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);

    const [leadsRes, custRes, propRes] = await Promise.all([
      fetch(`/api/leads?${params.toString()}`, { cache: "no-store" }),
      fetch("/api/customers", { cache: "no-store" }),
      fetch("/api/properties", { cache: "no-store" }),
    ]);

    if (leadsRes.ok) setItems((await leadsRes.json()).leads);
    if (custRes.ok) setCustomers((await custRes.json()).customers);
    if (propRes.ok) setProperties((await propRes.json()).properties);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(customerId),
        propertyId: propertyId ? Number(propertyId) : null,
        source,
        status,
        nextFollowupDate: nextFollowupDate || null,
        notes,
      }),
    });

    if (!res.ok) {
      const d = await res.json();
      setError(d.error ?? "Failed to create lead");
      setSaving(false);
      return;
    }

    setSaving(false);
    setFormOpen(false);
    setNotes("");
    setNextFollowupDate("");
    loadData();
  };

  const updateLead = async (
    id: number,
    patch: Partial<Pick<Lead, "status" | "nextFollowupDate">>
  ) => {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    loadData();
  };

  const deleteLead = async (id: number) => {
    if (!window.confirm("Delete this enquiry?")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    loadData();
  };

  const statuses = [
    "all",
    "new",
    "contacted",
    "interested",
    "visit_scheduled",
    "closed",
    "lost",
  ] as const;

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {t.leads.title}
            </h1>
            <p className="text-sm text-slate-500">{t.leads.subtitle}</p>
          </div>
          <TactileButton onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            {t.leads.add}
          </TactileButton>
        </div>

        <SpringCard className="p-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            ))}
          </div>
        </SpringCard>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <MessageSquareMore className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
              {t.leads.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="space-y-3">
            {items.map((l, idx) => (
              <SpringCard key={l.id} delay={idx * 0.03} className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {l.customerName}
                      </h3>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-600">
                        {l.source}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(l.enquiryDate)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-600 flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-teal-600" />
                      {l.customerPhone}
                      {l.propertyTitle && (
                        <span className="text-teal-800">
                          • {l.propertyTitle}
                        </span>
                      )}
                    </p>
                    {l.notes && (
                      <p className="text-xs text-slate-500 pt-1">{l.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <select
                      value={l.status}
                      onChange={(e) =>
                        updateLead(l.id, {
                          status: e.target.value as Lead["status"],
                        })
                      }
                      aria-label="Lead status"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-teal-600"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="interested">Interested</option>
                      <option value="visit_scheduled">Visit Scheduled</option>
                      <option value="closed">Closed</option>
                      <option value="lost">Lost</option>
                    </select>

                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
                      <Calendar className="h-3.5 w-3.5 text-amber-600" />
                      <input
                        type="date"
                        value={l.nextFollowupDate ?? ""}
                        onChange={(e) =>
                          updateLead(l.id, {
                            nextFollowupDate: e.target.value || null,
                          })
                        }
                        aria-label="Next follow-up date"
                        className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteLead(l.id)}
                      aria-label="Delete lead"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </SpringCard>
            ))}
          </div>
        )}

        {/* Add Enquiry Modal */}
        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.leads.add}
        >
          <form onSubmit={handleCreate} className="space-y-4">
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
                Interested Property (optional)
              </label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
              >
                <option value="">General Requirement</option>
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
                  Source
                </label>
                <select
                  value={source}
                  onChange={(e) =>
                    setSource(e.target.value as Lead["source"])
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="website">Website</option>
                  <option value="referral">Referral</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as Lead["status"])
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="interested">Interested</option>
                  <option value="visit_scheduled">Visit Scheduled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.leads.nextFollowup}
              </label>
              <input
                type="date"
                value={nextFollowupDate}
                onChange={(e) => setNextFollowupDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
              />
            </div>

            {error && (
              <p className="text-xs font-semibold text-rose-600">{error}</p>
            )}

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

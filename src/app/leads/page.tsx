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
  SkeletonBlock,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";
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

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

export default function LeadsPage() {
  const { t } = useBroker();
  const { toast } = useToast();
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
  const [busyId, setBusyId] = useState<number | null>(null);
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
    if (saving) return;
    setSaving(true);
    setError("");

    try {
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
        toast(d.error ?? "Failed to create lead", "error");
        return;
      }

      toast("Enquiry saved");
      setFormOpen(false);
      setNotes("");
      setNextFollowupDate("");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const updateLead = async (
    id: number,
    patch: Partial<Pick<Lead, "status" | "nextFollowupDate">>
  ) => {
    if (busyId === id) return;
    setBusyId(id);
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      toast("Lead updated");
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const deleteLead = async (id: number) => {
    if (busyId === id) return;
    if (!window.confirm("Delete this enquiry?")) return;
    setBusyId(id);
    try {
      await fetch(`/api/leads/${id}`, { method: "DELETE" });
      await loadData();
    } finally {
      setBusyId(null);
    }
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              {t.leads.subtitle}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
              {t.leads.title}
            </h1>
          </div>
          <TactileButton onClick={() => setFormOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            {t.leads.add}
          </TactileButton>
        </div>

        <SpringCard className="p-2.5 overflow-x-auto">
          <div className="flex gap-1.5 min-w-max">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-600 hover:bg-neutral-100"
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
              <SkeletonBlock key={i} className="h-24" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <MessageSquareMore className="mx-auto h-8 w-8 text-neutral-300" />
            <p className="mt-3 text-xs font-medium text-neutral-500">
              {t.leads.empty}
            </p>
          </SpringCard>
        ) : (
          <SpringCard className="divide-y divide-neutral-100 overflow-hidden">
            {items.map((l) => (
              <div
                key={l.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:px-5 hover:bg-neutral-50/50 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {l.customerName}
                    </h3>
                    <span className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium uppercase text-neutral-600">
                      {l.source}
                    </span>
                    <span className="text-xs text-neutral-400 tabular-nums">
                      {formatDate(l.enquiryDate)}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 flex items-center gap-2 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-neutral-400" />
                    {l.customerPhone}
                    {l.propertyTitle && (
                      <span className="text-neutral-800 font-medium">
                        · {l.propertyTitle}
                      </span>
                    )}
                  </p>
                  {l.notes && (
                    <p className="text-xs text-neutral-500 pt-0.5">{l.notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    disabled={busyId === l.id}
                    value={l.status}
                    onChange={(e) =>
                      updateLead(l.id, {
                        status: e.target.value as Lead["status"],
                      })
                    }
                    aria-label="Lead status"
                    className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 outline-none focus:border-neutral-900 disabled:opacity-50"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="interested">Interested</option>
                    <option value="visit_scheduled">Visit Scheduled</option>
                    <option value="closed">Closed</option>
                    <option value="lost">Lost</option>
                  </select>

                  <div className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5">
                    <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                    <input
                      type="date"
                      disabled={busyId === l.id}
                      value={l.nextFollowupDate ?? ""}
                      onChange={(e) =>
                        updateLead(l.id, {
                          nextFollowupDate: e.target.value || null,
                        })
                      }
                      aria-label="Next follow-up date"
                      className="bg-transparent text-xs font-medium text-neutral-700 outline-none tabular-nums"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => deleteLead(l.id)}
                    aria-label="Delete lead"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </SpringCard>
        )}

        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.leads.add}
        >
          <form onSubmit={handleCreate} className="space-y-4">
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
                Interested Property (optional)
              </label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className={inputClass}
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
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Source
                </label>
                <select
                  value={source}
                  onChange={(e) =>
                    setSource(e.target.value as Lead["source"])
                  }
                  className={inputClass}
                >
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="website">Website</option>
                  <option value="referral">Referral</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as Lead["status"])
                  }
                  className={inputClass}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="interested">Interested</option>
                  <option value="visit_scheduled">Visit Scheduled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                {t.leads.nextFollowup}
              </label>
              <input
                type="date"
                value={nextFollowupDate}
                onChange={(e) => setNextFollowupDate(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                Notes
              </label>
              <textarea
                rows={3}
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

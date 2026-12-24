"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  MessageSquareMore,
  Plus,
  Calendar,
  Phone,
  Trash2,
  LayoutList,
  Columns3,
  ArrowRight,
  GripVertical,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { useBroker } from "@/context/BrokerContext";
import {
  LUXURY_SPRING,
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
  "w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-emerald-800 focus:ring-2 focus:ring-emerald-800/10";

const BOARD_COLUMNS: Array<{
  status: Lead["status"];
  label: string;
  next?: Lead["status"];
}> = [
  { status: "new", label: "New", next: "contacted" },
  { status: "contacted", label: "Contacted", next: "interested" },
  { status: "interested", label: "Interested", next: "visit_scheduled" },
  { status: "visit_scheduled", label: "Visit Scheduled", next: "closed" },
  { status: "closed", label: "Closed" },
];

export default function LeadsPage() {
  const { t } = useBroker();
  const { toast } = useToast();
  const [items, setItems] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<SimpleOption[]>([]);
  const [properties, setProperties] = useState<SimpleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"list" | "board">("list");

  const [formOpen, setFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [source, setSource] = useState<Lead["source"]>("phone");
  const [status, setStatus] = useState<Lead["status"]>("new");
  const [nextFollowupDate, setNextFollowupDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Lead["status"] | null>(null);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (viewMode === "list" && statusFilter !== "all") {
      params.set("status", statusFilter);
    }

    const [leadsRes, custRes, propRes] = await Promise.all([
      fetch(`/api/leads?${params.toString()}`, { cache: "no-store" }),
      fetch("/api/customers", { cache: "no-store" }),
      fetch("/api/properties", { cache: "no-store" }),
    ]);

    if (leadsRes.ok) setItems((await leadsRes.json()).leads);
    if (custRes.ok) setCustomers((await custRes.json()).customers);
    if (propRes.ok) setProperties((await propRes.json()).properties);
    setLoading(false);
  }, [statusFilter, viewMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("new") === "1") {
        setFormOpen(true);
      }
    }
  }, []);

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
    // Optimistic update for snappy drag-and-drop
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      toast(
        patch.status
          ? `Moved to ${patch.status.replace("_", " ")}`
          : "Lead updated"
      );
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const handleDropOnColumn = (targetStatus: Lead["status"]) => {
    setDragOverCol(null);
    if (!draggedId) return;
    const lead = items.find((i) => i.id === draggedId);
    setDraggedId(null);
    if (!lead || lead.status === targetStatus) return;
    updateLead(lead.id, { status: targetStatus });
  };

  const deleteLead = async (id: number) => {
    if (busyId === id) return;
    if (!window.confirm("Delete this enquiry?")) return;
    setBusyId(id);
    try {
      await fetch(`/api/leads/${id}`, { method: "DELETE" });
      toast("Enquiry deleted", "info");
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
        <PageHeader
          title={t.leads.title}
          subtitle={t.leads.subtitle}
          action={
            <div className="flex items-center gap-2.5">
              {/* List / Board Switcher */}
              <div className="flex rounded-lg border border-stone-200 bg-white p-0.5">
                {(
                  [
                    { id: "list", label: "List", icon: LayoutList },
                    { id: "board", label: "Board", icon: Columns3 },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setViewMode(mode.id)}
                      className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        active ? "text-emerald-950" : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="leadViewMode"
                          transition={LUXURY_SPRING}
                          className="absolute inset-0 rounded-md bg-emerald-50 border border-emerald-200/70 -z-10"
                        />
                      )}
                      <Icon className="h-3.5 w-3.5" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>

              <TactileButton onClick={() => setFormOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                {t.leads.add}
              </TactileButton>
            </div>
          }
        />

        {viewMode === "list" && (
          <SpringCard className="p-2.5 overflow-x-auto">
            <div className="flex gap-1.5 min-w-max">
              {statuses.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                    statusFilter === st
                      ? "bg-emerald-900 text-white"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>
          </SpringCard>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <SkeletonBlock key={i} className="h-24" />
            ))}
          </div>
        ) : viewMode === "board" ? (
          /* Drag-and-Drop Kanban Pipeline Board */
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {BOARD_COLUMNS.map((col) => {
              const colLeads = items.filter((i) => i.status === col.status);
              const isOver = dragOverCol === col.status;
              return (
                <div
                  key={col.status}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverCol !== col.status) setDragOverCol(col.status);
                  }}
                  onDragLeave={() => {
                    if (dragOverCol === col.status) setDragOverCol(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropOnColumn(col.status);
                  }}
                  className={`rounded-xl border p-3 space-y-2.5 min-h-[240px] transition-colors ${
                    isOver
                      ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-500/20"
                      : "border-stone-200/90 bg-stone-50/70"
                  }`}
                >
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-stone-200/70">
                    <span className="text-xs font-semibold text-stone-800">
                      {col.label}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-stone-600 border border-stone-200 tabular-nums">
                      {colLeads.length}
                    </span>
                  </div>

                  {colLeads.length === 0 ? (
                    <p className="py-8 text-center text-[11px] text-stone-400">
                      {isOver ? "Drop here" : "No leads"}
                    </p>
                  ) : (
                    colLeads.map((l) => (
                      <motion.div
                        key={l.id}
                        layout
                        transition={LUXURY_SPRING}
                        draggable
                        onDragStart={() => setDraggedId(l.id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverCol(null);
                        }}
                        className={`rounded-lg border border-stone-200/90 bg-white p-3 shadow-xs space-y-2 cursor-grab active:cursor-grabbing transition-opacity ${
                          draggedId === l.id ? "opacity-50 scale-[0.98]" : "hover:border-stone-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-stone-900 truncate">
                              {l.customerName}
                            </p>
                            <p className="text-[11px] text-stone-500 truncate mt-0.5">
                              {l.propertyTitle ?? "General Enquiry"}
                            </p>
                          </div>
                          <GripVertical className="h-3.5 w-3.5 text-stone-300 shrink-0 mt-0.5" />
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                          <span className="text-[10px] uppercase font-medium text-stone-400">
                            {l.source}
                          </span>
                          {col.next && (
                            <button
                              type="button"
                              disabled={busyId === l.id}
                              onClick={() =>
                                updateLead(l.id, { status: col.next! })
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                            >
                              Move <ArrowRight className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        ) : items.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <MessageSquareMore className="mx-auto h-8 w-8 text-stone-300" />
            <p className="mt-3 text-xs font-medium text-stone-500">
              {t.leads.empty}
            </p>
          </SpringCard>
        ) : (
          <SpringCard className="divide-y divide-stone-100 overflow-hidden">
            {items.map((l) => (
              <div
                key={l.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:px-5 hover:bg-stone-50/50 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-stone-900">
                      {l.customerName}
                    </h3>
                    <span className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-medium uppercase text-stone-600">
                      {l.source}
                    </span>
                    <span className="text-xs text-stone-400 tabular-nums">
                      {formatDate(l.enquiryDate)}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 flex items-center gap-2 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-stone-400" />
                    {l.customerPhone}
                    {l.propertyTitle && (
                      <span className="text-stone-800 font-medium">
                        · {l.propertyTitle}
                      </span>
                    )}
                  </p>
                  {l.notes && (
                    <p className="text-xs text-stone-500 pt-0.5">{l.notes}</p>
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
                    className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 outline-none focus:border-emerald-800 disabled:opacity-50"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="interested">Interested</option>
                    <option value="visit_scheduled">Visit Scheduled</option>
                    <option value="closed">Closed</option>
                    <option value="lost">Lost</option>
                  </select>

                  <div className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5">
                    <Calendar className="h-3.5 w-3.5 text-stone-400" />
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
                      className="bg-transparent text-xs font-medium text-stone-700 outline-none tabular-nums"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => deleteLead(l.id)}
                    aria-label="Delete lead"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-50"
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
                <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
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
              <label className="mb-1.5 block text-xs font-medium text-stone-700">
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

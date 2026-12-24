"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BadgeIndianRupee, Plus, Wallet } from "lucide-react";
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
import { formatCompactINR, formatDate, formatINR } from "@/lib/format";

interface Deal {
  id: number;
  dealDate: string;
  dealValue: string;
  commissionType: "percentage" | "fixed";
  commissionRate: string;
  agreedCommission: string;
  receivedAmount: string;
  pendingAmount: string;
  paymentStatus: "pending" | "partial" | "paid";
  notes: string;
  customerName: string;
  propertyTitle: string;
}

interface OptionItem {
  id: number;
  name?: string;
  title?: string;
  price?: string;
}

const inputClass =
  "w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10";

export default function DealsPage() {
  const { t } = useBroker();
  const { toast } = useToast();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [customers, setCustomers] = useState<OptionItem[]>([]);
  const [properties, setProperties] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [dealDate, setDealDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [dealValue, setDealValue] = useState("");
  const [commissionType, setCommissionType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [commissionRate, setCommissionRate] = useState("2");
  const [agreedCommission, setAgreedCommission] = useState("");
  const [receivedAmount, setReceivedAmount] = useState("0");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [payDeal, setPayDeal] = useState<Deal | null>(null);
  const [payReceived, setPayReceived] = useState("");
  const [paySaving, setPaySaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [dRes, cRes, pRes] = await Promise.all([
      fetch("/api/deals", { cache: "no-store" }),
      fetch("/api/customers", { cache: "no-store" }),
      fetch("/api/properties", { cache: "no-store" }),
    ]);
    if (dRes.ok) setDeals((await dRes.json()).deals);
    if (cRes.ok) setCustomers((await cRes.json()).customers);
    if (pRes.ok) setProperties((await pRes.json()).properties);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (commissionType === "percentage" && dealValue && commissionRate) {
      const calc = (Number(dealValue) * Number(commissionRate)) / 100;
      setAgreedCommission(String(Math.round(calc)));
    }
  }, [dealValue, commissionRate, commissionType]);

  const handleRecordDeal = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: Number(customerId),
          propertyId: Number(propertyId),
          dealDate,
          dealValue: Number(dealValue),
          commissionType,
          commissionRate: Number(commissionRate),
          agreedCommission: Number(agreedCommission),
          receivedAmount: Number(receivedAmount || 0),
          notes,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to record deal");
        toast(d.error ?? "Failed to record deal", "error");
        return;
      }
      toast("Deal recorded & property status updated");
      setFormOpen(false);
      setNotes("");
      await loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!payDeal || paySaving) return;
    setPaySaving(true);
    try {
      await fetch(`/api/deals/${payDeal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receivedAmount: Number(payReceived) }),
      });
      toast("Payment updated");
      setPayDeal(null);
      await loadData();
    } finally {
      setPaySaving(false);
    }
  };

  const statusDot = (s: Deal["paymentStatus"]) => {
    if (s === "paid") return "bg-emerald-500";
    if (s === "partial") return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              {t.deals.subtitle}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
              {t.deals.title}
            </h1>
          </div>
          <TactileButton
            onClick={() => {
              setError("");
              setFormOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            {t.deals.add}
          </TactileButton>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <SkeletonBlock key={i} className="h-32" />
            ))}
          </div>
        ) : deals.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <BadgeIndianRupee className="mx-auto h-8 w-8 text-neutral-300" />
            <p className="mt-3 text-xs font-medium text-neutral-500">
              {t.deals.empty}
            </p>
          </SpringCard>
        ) : (
          <div className="space-y-4">
            {deals.map((d, idx) => {
              const agreed = Number(d.agreedCommission) || 1;
              const recv = Number(d.receivedAmount);
              const pct = Math.min(100, Math.round((recv / agreed) * 100));

              return (
                <SpringCard key={d.id} delay={idx * 0.03} className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          {d.propertyTitle}
                        </h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium capitalize text-neutral-700">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${statusDot(
                              d.paymentStatus
                            )}`}
                          />
                          {d.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                        {d.customerName} · {formatDate(d.dealDate)} ·{" "}
                        {t.deals.dealValue}:{" "}
                        <strong className="font-medium text-neutral-900">
                          {formatCompactINR(d.dealValue)}
                        </strong>
                      </p>
                    </div>

                    <TactileButton
                      variant="secondary"
                      onClick={() => {
                        setPayDeal(d);
                        setPayReceived(String(Number(d.receivedAmount)));
                      }}
                      className="!min-h-[34px] !px-3 !py-1.5 !text-xs"
                    >
                      <Wallet className="h-3.5 w-3.5 text-neutral-500" />
                      {t.deals.updatePayment}
                    </TactileButton>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg border border-neutral-100 bg-neutral-50/70 p-3 text-xs tabular-nums">
                    <div>
                      <span className="text-neutral-400 block">
                        {t.deals.agreed}
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {formatINR(d.agreedCommission)}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">
                        {t.deals.received}
                      </span>
                      <span className="font-semibold text-emerald-700">
                        {formatINR(d.receivedAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block">
                        {t.deals.pending}
                      </span>
                      <span className="font-semibold text-amber-700">
                        {formatINR(d.pendingAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-neutral-900 transition-all duration-300"
                    />
                  </div>
                </SpringCard>
              );
            })}
          </div>
        )}

        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.deals.add}
        >
          <form onSubmit={handleRecordDeal} className="space-y-4">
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
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  const found = properties.find(
                    (p) => String(p.id) === e.target.value
                  );
                  if (found?.price) setDealValue(String(Number(found.price)));
                }}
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
                  Deal Date *
                </label>
                <input
                  type="date"
                  required
                  value={dealDate}
                  onChange={(e) => setDealDate(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Deal Value (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Commission Type
                </label>
                <select
                  value={commissionType}
                  onChange={(e) =>
                    setCommissionType(
                      e.target.value as "percentage" | "fixed"
                    )
                  }
                  className={inputClass}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              {commissionType === "percentage" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                    Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Agreed Commission (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={agreedCommission}
                  onChange={(e) => setAgreedCommission(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Received Now (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(e.target.value)}
                  className={inputClass}
                />
              </div>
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

        <ModalShell
          open={!!payDeal}
          onClose={() => setPayDeal(null)}
          title={t.deals.updatePayment}
        >
          {payDeal && (
            <form onSubmit={handleUpdatePayment} className="space-y-4">
              <p className="text-xs text-neutral-600 tabular-nums">
                {payDeal.propertyTitle} — Agreed:{" "}
                <strong className="text-neutral-900">
                  {formatINR(payDeal.agreedCommission)}
                </strong>
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-700">
                  Total Received Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={Number(payDeal.agreedCommission)}
                  value={payReceived}
                  onChange={(e) => setPayReceived(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="flex justify-end gap-2">
                <TactileButton
                  variant="secondary"
                  onClick={() => setPayDeal(null)}
                >
                  {t.common.cancel}
                </TactileButton>
                <TactileButton type="submit" disabled={paySaving}>
                  {paySaving ? "Saving..." : t.common.save}
                </TactileButton>
              </div>
            </form>
          )}
        </ModalShell>
      </PageWrapper>
    </AppShell>
  );
}

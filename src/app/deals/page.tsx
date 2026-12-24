"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BadgeIndianRupee, Plus, Wallet } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import {
  ModalShell,
  PageWrapper,
  SpringCard,
  TactileButton,
} from "@/components/MotionPrimitives";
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

export default function DealsPage() {
  const { t } = useBroker();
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

  // Payment update modal
  const [payDeal, setPayDeal] = useState<Deal | null>(null);
  const [payReceived, setPayReceived] = useState("");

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

  // Auto-calculate agreed commission
  useEffect(() => {
    if (commissionType === "percentage" && dealValue && commissionRate) {
      const calc = (Number(dealValue) * Number(commissionRate)) / 100;
      setAgreedCommission(String(Math.round(calc)));
    }
  }, [dealValue, commissionRate, commissionType]);

  const handleRecordDeal = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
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
    setSaving(false);
    if (res.ok) {
      setFormOpen(false);
      setNotes("");
      loadData();
    }
  };

  const handleUpdatePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!payDeal) return;
    await fetch(`/api/deals/${payDeal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receivedAmount: Number(payReceived) }),
    });
    setPayDeal(null);
    loadData();
  };

  return (
    <AppShell>
      <PageWrapper>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              {t.deals.title}
            </h1>
            <p className="text-sm text-slate-500">{t.deals.subtitle}</p>
          </div>
          <TactileButton onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4" />
            {t.deals.add}
          </TactileButton>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl bg-slate-200/70"
              />
            ))}
          </div>
        ) : deals.length === 0 ? (
          <SpringCard className="p-10 text-center">
            <BadgeIndianRupee className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-500">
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
                <SpringCard key={d.id} delay={idx * 0.04} className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {d.propertyTitle}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            d.paymentStatus === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : d.paymentStatus === "partial"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {d.paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {d.customerName} • {formatDate(d.dealDate)} •{" "}
                        {t.deals.dealValue}:{" "}
                        <strong className="text-slate-800">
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
                      className="!min-h-[38px] !px-3.5 !py-1.5 !text-xs"
                    >
                      <Wallet className="h-3.5 w-3.5 text-teal-700" />
                      {t.deals.updatePayment}
                    </TactileButton>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="text-slate-400 block">
                        {t.deals.agreed}
                      </span>
                      <span className="font-black text-slate-900">
                        {formatINR(d.agreedCommission)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        {t.deals.received}
                      </span>
                      <span className="font-black text-emerald-700">
                        {formatINR(d.receivedAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        {t.deals.pending}
                      </span>
                      <span className="font-black text-amber-700">
                        {formatINR(d.pendingAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500"
                    />
                  </div>
                </SpringCard>
              );
            })}
          </div>
        )}

        {/* Record Deal Modal */}
        <ModalShell
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t.deals.add}
        >
          <form onSubmit={handleRecordDeal} className="space-y-4">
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
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  const found = properties.find(
                    (p) => String(p.id) === e.target.value
                  );
                  if (found?.price) setDealValue(String(Number(found.price)));
                }}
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
                  Deal Date *
                </label>
                <input
                  type="date"
                  required
                  value={dealDate}
                  onChange={(e) => setDealDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Deal Value (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Commission Type
                </label>
                <select
                  value={commissionType}
                  onChange={(e) =>
                    setCommissionType(
                      e.target.value as "percentage" | "fixed"
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-teal-600"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              {commissionType === "percentage" && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Rate (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Agreed Commission (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={agreedCommission}
                  onChange={(e) => setAgreedCommission(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Received Now (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={receivedAmount}
                  onChange={(e) => setReceivedAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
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

        {/* Update Payment Modal */}
        <ModalShell
          open={!!payDeal}
          onClose={() => setPayDeal(null)}
          title={t.deals.updatePayment}
        >
          {payDeal && (
            <form onSubmit={handleUpdatePayment} className="space-y-4">
              <p className="text-sm text-slate-600">
                {payDeal.propertyTitle} — Agreed:{" "}
                <strong>{formatINR(payDeal.agreedCommission)}</strong>
              </p>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Total Received Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={Number(payDeal.agreedCommission)}
                  value={payReceived}
                  onChange={(e) => setPayReceived(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600"
                />
              </div>
              <div className="flex justify-end gap-2">
                <TactileButton
                  variant="secondary"
                  onClick={() => setPayDeal(null)}
                >
                  {t.common.cancel}
                </TactileButton>
                <TactileButton type="submit">{t.common.save}</TactileButton>
              </div>
            </form>
          )}
        </ModalShell>
      </PageWrapper>
    </AppShell>
  );
}

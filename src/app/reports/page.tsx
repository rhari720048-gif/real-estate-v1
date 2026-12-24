"use client";

import { useEffect, useState } from "react";
import { BarChart3, Building2, BadgeIndianRupee, Clock, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import { PageWrapper, SpringCard } from "@/components/MotionPrimitives";
import { formatCompactINR, formatINR } from "@/lib/format";

interface ReportData {
  summary: {
    activeProperties: number;
    totalClosedDeals: number;
    totalCommissionReceived: number;
    totalCommissionPending: number;
    thisMonthDeals: number;
    thisMonthReceived: number;
    thisMonthPending: number;
  };
  monthly: Array<{
    month: string;
    closedDeals: number;
    dealVolume: number;
    commissionReceived: number;
    commissionPending: number;
  }>;
}

export default function ReportsPage() {
  const { t } = useBroker();
  const [data, setData] = useState<ReportData | null>(null);

  useEffect(() => {
    fetch("/api/reports", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setData(d));
  }, []);

  const cards = [
    {
      label: t.reports.thisMonthDeals,
      value: data ? String(data.summary.thisMonthDeals) : "—",
      icon: CheckCircle2,
      color: "text-teal-700 bg-teal-50",
    },
    {
      label: t.reports.commissionReceived,
      value: data ? formatINR(data.summary.totalCommissionReceived) : "—",
      icon: BadgeIndianRupee,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      label: t.reports.commissionPending,
      value: data ? formatINR(data.summary.totalCommissionPending) : "—",
      icon: Clock,
      color: "text-amber-700 bg-amber-50",
    },
    {
      label: t.reports.activeInventory,
      value: data ? String(data.summary.activeProperties) : "—",
      icon: Building2,
      color: "text-sky-700 bg-sky-50",
    },
  ];

  return (
    <AppShell>
      <PageWrapper>
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {t.reports.title}
          </h1>
          <p className="text-sm text-slate-500">{t.reports.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, idx) => {
            const Icon = c.icon;
            return (
              <SpringCard key={c.label} delay={idx * 0.05} className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {c.label}
                    </p>
                    <p className="mt-2 text-2xl font-black text-slate-900">
                      {c.value}
                    </p>
                  </div>
                  <div className={`rounded-2xl p-3 ${c.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </SpringCard>
            );
          })}
        </div>

        <SpringCard delay={0.15} className="p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-5 w-5 text-teal-700" />
            {t.reports.monthlyBreakdown}
          </h2>

          {!data || data.monthly.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              No closed deals recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400">
                    <th className="py-3 pr-4">{t.reports.month}</th>
                    <th className="py-3 pr-4">{t.reports.closedDeals}</th>
                    <th className="py-3 pr-4">{t.reports.dealVolume}</th>
                    <th className="py-3 pr-4">{t.reports.commissionReceived}</th>
                    <th className="py-3">{t.reports.commissionPending}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.monthly.map((m) => (
                    <tr key={m.month} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pr-4 font-bold text-slate-900">
                        {m.month}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-slate-700">
                        {m.closedDeals}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-slate-700">
                        {formatCompactINR(m.dealVolume)}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-emerald-700">
                        {formatINR(m.commissionReceived)}
                      </td>
                      <td className="py-3.5 font-bold text-amber-700">
                        {formatINR(m.commissionPending)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SpringCard>
      </PageWrapper>
    </AppShell>
  );
}

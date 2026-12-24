"use client";

import { useEffect, useState } from "react";
import { Building2, BadgeIndianRupee, Clock, CheckCircle2 } from "lucide-react";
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
    },
    {
      label: t.reports.commissionReceived,
      value: data ? formatINR(data.summary.totalCommissionReceived) : "—",
      icon: BadgeIndianRupee,
    },
    {
      label: t.reports.commissionPending,
      value: data ? formatINR(data.summary.totalCommissionPending) : "—",
      icon: Clock,
    },
    {
      label: t.reports.activeInventory,
      value: data ? String(data.summary.activeProperties) : "—",
      icon: Building2,
    },
  ];

  return (
    <AppShell>
      <PageWrapper>
        <div className="border-b border-neutral-200/80 pb-5">
          <p className="text-xs font-medium text-neutral-500">
            {t.reports.subtitle}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
            {t.reports.title}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, idx) => {
            const Icon = c.icon;
            return (
              <SpringCard key={c.label} delay={idx * 0.04} className="p-5">
                <div className="flex items-center justify-between text-neutral-500">
                  <span className="text-xs font-medium">{c.label}</span>
                  <Icon className="h-4 w-4 text-neutral-400" />
                </div>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900 tabular-nums">
                  {c.value}
                </p>
              </SpringCard>
            );
          })}
        </div>

        <SpringCard delay={0.12} className="overflow-hidden">
          <div className="border-b border-neutral-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-neutral-900">
              {t.reports.monthlyBreakdown}
            </h2>
          </div>

          {!data || data.monthly.length === 0 ? (
            <p className="p-6 text-xs text-neutral-500">
              No closed deals recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 font-medium text-neutral-400">
                    <th className="px-5 py-3">{t.reports.month}</th>
                    <th className="px-5 py-3">{t.reports.closedDeals}</th>
                    <th className="px-5 py-3">{t.reports.dealVolume}</th>
                    <th className="px-5 py-3">{t.reports.commissionReceived}</th>
                    <th className="px-5 py-3 text-right">{t.reports.commissionPending}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 tabular-nums">
                  {data.monthly.map((m) => (
                    <tr key={m.month} className="hover:bg-neutral-50/60">
                      <td className="px-5 py-3.5 font-medium text-neutral-900">
                        {m.month}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-700">
                        {m.closedDeals}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-700">
                        {formatCompactINR(m.dealVolume)}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-emerald-700">
                        {formatINR(m.commissionReceived)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-amber-700">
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

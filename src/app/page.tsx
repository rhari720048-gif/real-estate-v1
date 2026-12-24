"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  Building2,
  MessageSquareMore,
  BellRing,
  CalendarCheck2,
  Plus,
  UserPlus,
  PhoneCall,
  Check,
  Clock,
  ArrowUpRight,
  BadgeIndianRupee,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import { PageWrapper, SpringCard, TactileButton } from "@/components/MotionPrimitives";
import { useToast } from "@/components/ToastProvider";
import { formatCompactINR, formatDate } from "@/lib/format";

interface DashboardData {
  stats: {
    activeProperties: number;
    newEnquiries: number;
    followupsToday: number;
    upcomingVisits: number;
  };
  pipeline: {
    new: number;
    contacted: number;
    interested: number;
    visit_scheduled: number;
    closed: number;
  };
  commission: {
    received: number;
    pending: number;
    totalDeals: number;
  };
  followupsDue: Array<{
    id: number;
    customerName: string;
    customerPhone: string;
    propertyTitle: string | null;
    nextFollowupDate: string;
    status: string;
    isOverdue: boolean;
  }>;
  upcomingVisits: Array<{
    id: number;
    visitDate: string;
    visitTime: string;
    customerName: string;
    propertyTitle: string;
    propertyLocation: string;
  }>;
  recentEnquiries: Array<{
    id: number;
    customerName: string;
    source: string;
    propertyTitle: string | null;
    status: string;
    enquiryDate: string;
  }>;
  notifications: Array<{
    id: number;
    title: string;
    message: string;
    type: string;
  }>;
}

export default function DashboardPage() {
  const { broker, t } = useBroker();
  const { toast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!broker) return;
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [broker]);

  useEffect(() => {
    if (broker) {
      loadDashboard();
    }
  }, [broker, loadDashboard]);

  const markFollowupDone = async (leadId: number) => {
    if (busyId === leadId) return;
    setBusyId(leadId);
    try {
      await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextFollowupDate: null, status: "contacted" }),
      });
      toast("Follow-up marked as contacted");
      await loadDashboard();
    } finally {
      setBusyId(null);
    }
  };

  const dismissNotifications = async () => {
    await fetch("/api/notifications", { method: "PATCH" });
    loadDashboard();
  };

  const kpis = [
    {
      label: t.dashboard.activeProperties,
      value: data?.stats.activeProperties ?? 0,
      icon: Building2,
      href: "/properties",
    },
    {
      label: t.dashboard.newEnquiries,
      value: data?.stats.newEnquiries ?? 0,
      icon: MessageSquareMore,
      href: "/leads",
    },
    {
      label: t.dashboard.followupsToday,
      value: data?.stats.followupsToday ?? 0,
      icon: BellRing,
      href: "/leads",
    },
    {
      label: t.dashboard.upcomingVisits,
      value: data?.stats.upcomingVisits ?? 0,
      icon: CalendarCheck2,
      href: "/visits",
    },
  ];

  const pipelineStages = [
    { key: "new", label: "New", count: data?.pipeline.new ?? 0, color: "bg-stone-400" },
    { key: "contacted", label: "Contacted", count: data?.pipeline.contacted ?? 0, color: "bg-amber-500" },
    { key: "interested", label: "Interested", count: data?.pipeline.interested ?? 0, color: "bg-emerald-500" },
    { key: "visit_scheduled", label: "Visit", count: data?.pipeline.visit_scheduled ?? 0, color: "bg-emerald-700" },
    { key: "closed", label: "Closed", count: data?.pipeline.closed ?? 0, color: "bg-emerald-900" },
  ] as const;

  const pipelineTotal = pipelineStages.reduce((s, i) => s + i.count, 0) || 1;
  const commTotal = (data?.commission.received ?? 0) + (data?.commission.pending ?? 0);
  const commPct = commTotal > 0 ? Math.round(((data?.commission.received ?? 0) / commTotal) * 100) : 0;

  return (
    <AppShell>
      <PageWrapper>
        {/* Executive Hero Spotlight Card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-2xl bg-emerald-950 p-6 sm:p-7 text-white shadow-[0_8px_30px_-8px_rgba(6,78,59,0.35)]"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-700/60 bg-emerald-900/60 px-3 py-1 text-[11px] font-medium text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {broker?.businessName} ·{" "}
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {t.dashboard.welcome}, {broker?.name?.split(" ")[0]}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-200/85 tabular-nums">
                {data
                  ? `${data.stats.followupsToday} follow-up(s) due today · ${data.stats.upcomingVisits} upcoming site visit(s) · ${formatCompactINR(data.commission.received)} commission collected`
                  : t.tagline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/properties?new=1"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-50 transition-colors shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.dashboard.addProperty}
              </Link>
              <Link
                href="/leads?new=1"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/80 bg-emerald-900/70 px-4 py-2.5 text-xs font-medium text-white hover:bg-emerald-800/80 transition-colors"
              >
                <MessageSquareMore className="h-3.5 w-3.5" />
                {t.dashboard.addEnquiry}
              </Link>
            </div>
          </div>
        </motion.div>

        {data && data.notifications.length > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
              <span className="font-medium">{data.notifications[0].message}</span>
            </div>
            <button
              type="button"
              onClick={dismissNotifications}
              className="font-semibold text-amber-800 hover:underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Top Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <Link key={kpi.label} href={kpi.href}>
                <SpringCard delay={idx * 0.04} className="p-5 h-full hover:border-emerald-800/30">
                  <div className="flex items-center justify-between text-stone-500">
                    <span className="text-xs font-medium">{kpi.label}</span>
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <motion.p
                    key={kpi.value}
                    initial={{ opacity: 0.4, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 tabular-nums"
                  >
                    {loading ? "—" : kpi.value}
                  </motion.p>
                </SpringCard>
              </Link>
            );
          })}
        </div>

        {/* 5. Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/properties?new=1">
            <TactileButton>
              <Plus className="h-3.5 w-3.5" />
              {t.dashboard.addProperty}
            </TactileButton>
          </Link>
          <Link href="/customers?new=1">
            <TactileButton variant="secondary">
              <UserPlus className="h-3.5 w-3.5 text-emerald-800" />
              {t.dashboard.addCustomer}
            </TactileButton>
          </Link>
          <Link href="/leads?new=1">
            <TactileButton variant="secondary">
              <MessageSquareMore className="h-3.5 w-3.5 text-emerald-800" />
              {t.dashboard.addEnquiry}
            </TactileButton>
          </Link>
          <Link href="/visits?new=1">
            <TactileButton variant="secondary">
              <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-800" />
              {t.dashboard.scheduleVisit}
            </TactileButton>
          </Link>
        </div>

        {/* Lead Pipeline & Commission Snapshot */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <SpringCard delay={0.08} className="p-5 lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-stone-900">
                Lead Pipeline
              </h2>
              <Link
                href="/leads"
                className="text-xs font-medium text-emerald-800 hover:underline flex items-center gap-0.5"
              >
                Open board <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100 flex">
              {pipelineStages.map((s) =>
                s.count > 0 ? (
                  <motion.div
                    key={s.key}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ width: `${(s.count / pipelineTotal) * 100}%`, originX: 0 }}
                    className={`h-full ${s.color}`}
                  />
                ) : null
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-2">
              {pipelineStages.map((s) => (
                <Link
                  key={s.key}
                  href="/leads"
                  className="rounded-lg border border-stone-100 bg-stone-50/70 px-3 py-2 hover:border-stone-200 transition-colors"
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${s.color}`} />
                    <span className="text-[11px] font-medium text-stone-500 truncate">
                      {s.label}
                    </span>
                  </div>
                  <p className="mt-1 text-base font-semibold text-stone-900 tabular-nums">
                    {s.count}
                  </p>
                </Link>
              ))}
            </div>
          </SpringCard>

          <SpringCard delay={0.1} className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-900 flex items-center gap-1.5">
                <BadgeIndianRupee className="h-4 w-4 text-emerald-800" />
                Commission
              </h2>
              <Link
                href="/deals"
                className="text-xs font-medium text-emerald-800 hover:underline flex items-center gap-0.5"
              >
                Deals <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="my-3 grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <p className="text-[11px] font-medium text-stone-400">Received</p>
                <p className="text-lg font-semibold text-emerald-800">
                  {formatCompactINR(data?.commission.received ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-stone-400">Pending</p>
                <p className="text-lg font-semibold text-amber-700">
                  {formatCompactINR(data?.commission.pending ?? 0)}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1 tabular-nums">
                <span>Collection Progress</span>
                <span className="font-medium text-stone-800">{commPct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                <div
                  style={{ width: `${commPct}%` }}
                  className="h-full rounded-full bg-emerald-800 transition-all duration-500"
                />
              </div>
            </div>
          </SpringCard>
        </div>

        {/* 2. Follow-ups Due Today & 3. Upcoming Site Visits */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SpringCard delay={0.12} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-stone-900">
                {t.dashboard.followupsSection}
              </h2>
              <Link
                href="/leads"
                className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!data || data.followupsDue.length === 0 ? (
              <p className="p-6 text-xs text-stone-500">
                {t.dashboard.noFollowups}
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.followupsDue.map((f) => (
                  <div
                    key={f.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-stone-50/60 transition-colors border-l-2 ${
                      f.isOverdue ? "border-l-red-500" : "border-l-amber-400"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-stone-900 truncate">
                          {f.customerName}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            f.isOverdue
                              ? "bg-red-50 text-red-700 border border-red-200/70"
                              : "bg-amber-50 text-amber-800 border border-amber-200/70"
                          }`}
                        >
                          {f.isOverdue
                            ? t.dashboard.overdue
                            : t.dashboard.dueToday}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        {f.propertyTitle ?? "General Requirement"} ·{" "}
                        {f.customerPhone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`tel:${f.customerPhone}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        <PhoneCall className="h-3 w-3 text-stone-500" />
                        Call
                      </a>
                      <button
                        type="button"
                        disabled={busyId === f.id}
                        onClick={() => markFollowupDone(f.id)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-900 px-2.5 text-xs font-medium text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3 w-3" />
                        {t.dashboard.markDone}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpringCard>

          {/* 3. Upcoming Site Visits */}
          <SpringCard delay={0.16} className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-stone-900">
                {t.dashboard.visitsSection}
              </h2>
              <Link
                href="/visits"
                className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!data || data.upcomingVisits.length === 0 ? (
              <p className="p-6 text-xs text-stone-500">
                {t.dashboard.noVisits}
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.upcomingVisits.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-stone-50/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-stone-900 truncate">
                        {v.customerName}
                      </p>
                      <p className="text-xs text-stone-500 truncate mt-0.5">
                        {v.propertyTitle}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium text-stone-900 tabular-nums">
                        {formatDate(v.visitDate)}
                      </p>
                      <p className="text-[11px] text-stone-500 flex items-center justify-end gap-1 mt-0.5 tabular-nums">
                        <Clock className="h-3 w-3" /> {v.visitTime}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpringCard>
        </div>

        {/* 4. Recent Enquiries */}
        <SpringCard delay={0.2} className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-stone-900">
              {t.dashboard.enquiriesSection}
            </h2>
            <Link
              href="/leads"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-0.5"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data || data.recentEnquiries.length === 0 ? (
            <p className="p-6 text-xs text-stone-500">
              {t.dashboard.noEnquiries}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-100 text-stone-400 font-medium">
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Property</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {data.recentEnquiries.map((e) => (
                    <tr
                      key={e.id}
                      className="hover:bg-stone-50/60 transition-colors"
                    >
                      <td className="px-5 py-3.5 font-medium text-stone-900">
                        {e.customerName}
                      </td>
                      <td className="px-5 py-3.5 text-stone-600">
                        {e.propertyTitle ?? "General Enquiry"}
                      </td>
                      <td className="px-5 py-3.5 uppercase text-stone-500 font-medium">
                        {e.source}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 capitalize">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                          {e.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-stone-500 tabular-nums">
                        {formatDate(e.enquiryDate)}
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

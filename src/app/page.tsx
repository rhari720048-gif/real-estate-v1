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
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBroker } from "@/context/BrokerContext";
import { PageWrapper, SpringCard, TactileButton } from "@/components/MotionPrimitives";
import { formatDate } from "@/lib/format";

interface DashboardData {
  stats: {
    activeProperties: number;
    newEnquiries: number;
    followupsToday: number;
    upcomingVisits: number;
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
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const markFollowupDone = async (leadId: number) => {
    await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nextFollowupDate: null, status: "contacted" }),
    });
    loadDashboard();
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
      color: "from-teal-600 to-emerald-500",
      href: "/properties",
    },
    {
      label: t.dashboard.newEnquiries,
      value: data?.stats.newEnquiries ?? 0,
      icon: MessageSquareMore,
      color: "from-sky-600 to-cyan-500",
      href: "/leads",
    },
    {
      label: t.dashboard.followupsToday,
      value: data?.stats.followupsToday ?? 0,
      icon: BellRing,
      color: "from-amber-500 to-orange-500",
      href: "/leads",
    },
    {
      label: t.dashboard.upcomingVisits,
      value: data?.stats.upcomingVisits ?? 0,
      icon: CalendarCheck2,
      color: "from-indigo-600 to-violet-500",
      href: "/visits",
    },
  ];

  return (
    <AppShell>
      <PageWrapper>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              {t.tagline}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              {t.dashboard.welcome}, {broker?.name?.split(" ")[0]} 👋
            </h1>
          </div>

          {data && data.notifications.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs font-semibold text-amber-900 shadow-sm"
            >
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
              <span>{data.notifications[0].message}</span>
              <button
                type="button"
                onClick={dismissNotifications}
                className="ml-2 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-amber-800 shadow-xs hover:bg-amber-100 cursor-pointer"
              >
                Clear
              </button>
            </motion.div>
          )}
        </div>

        {/* 1. Top Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <Link key={kpi.label} href={kpi.href}>
                <SpringCard delay={idx * 0.05} className="p-5 h-full">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">
                        {kpi.label}
                      </p>
                      <p className="mt-2 text-3xl font-black text-slate-900">
                        {loading ? "—" : kpi.value}
                      </p>
                    </div>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${kpi.color} text-white shadow-md`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </SpringCard>
              </Link>
            );
          })}
        </div>

        {/* 5. Quick Actions */}
        <SpringCard delay={0.15} className="p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            {t.dashboard.quickActions}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link href="/properties?new=1">
              <TactileButton className="w-full justify-start">
                <Plus className="h-4 w-4" />
                {t.dashboard.addProperty}
              </TactileButton>
            </Link>
            <Link href="/customers?new=1">
              <TactileButton variant="secondary" className="w-full justify-start">
                <UserPlus className="h-4 w-4 text-teal-700" />
                {t.dashboard.addCustomer}
              </TactileButton>
            </Link>
            <Link href="/leads?new=1">
              <TactileButton variant="secondary" className="w-full justify-start">
                <MessageSquareMore className="h-4 w-4 text-sky-600" />
                {t.dashboard.addEnquiry}
              </TactileButton>
            </Link>
            <Link href="/visits?new=1">
              <TactileButton variant="secondary" className="w-full justify-start">
                <CalendarCheck2 className="h-4 w-4 text-indigo-600" />
                {t.dashboard.scheduleVisit}
              </TactileButton>
            </Link>
          </div>
        </SpringCard>

        {/* 2. Follow-ups Due Today & 3. Upcoming Site Visits */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SpringCard delay={0.2} className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BellRing className="h-5 w-5 text-amber-500" />
                {t.dashboard.followupsSection}
              </h2>
              <Link
                href="/leads"
                className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
              >
                All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!data || data.followupsDue.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                {t.dashboard.noFollowups}
              </p>
            ) : (
              <div className="space-y-3">
                {data.followupsDue.map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {f.customerName}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            f.isOverdue
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {f.isOverdue
                            ? t.dashboard.overdue
                            : t.dashboard.dueToday}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {f.propertyTitle ?? "General Requirement"} •{" "}
                        {f.customerPhone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`tel:${f.customerPhone}`}
                        className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        <PhoneCall className="h-3.5 w-3.5 text-teal-600" />
                        Call
                      </a>
                      <button
                        type="button"
                        onClick={() => markFollowupDone(f.id)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-teal-600 px-3 text-xs font-bold text-white hover:bg-teal-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.dashboard.markDone}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpringCard>

          {/* 3. Upcoming Site Visits */}
          <SpringCard delay={0.25} className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarCheck2 className="h-5 w-5 text-indigo-600" />
                {t.dashboard.visitsSection}
              </h2>
              <Link
                href="/visits"
                className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
              >
                All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {!data || data.upcomingVisits.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                {t.dashboard.noVisits}
              </p>
            ) : (
              <div className="space-y-3">
                {data.upcomingVisits.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {v.customerName}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {v.propertyTitle}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-indigo-700">
                        {formatDate(v.visitDate)}
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center justify-end gap-1 mt-0.5">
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
        <SpringCard delay={0.3} className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {t.dashboard.enquiriesSection}
            </h2>
            <Link
              href="/leads"
              className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!data || data.recentEnquiries.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              {t.dashboard.noEnquiries}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.recentEnquiries.map((e) => (
                <div
                  key={e.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {e.customerName}
                    </p>
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 capitalize">
                      {e.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 truncate">
                    {e.propertyTitle ?? "General Enquiry"}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="uppercase font-semibold">{e.source}</span>
                    <span>{formatDate(e.enquiryDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SpringCard>
      </PageWrapper>
    </AppShell>
  );
}

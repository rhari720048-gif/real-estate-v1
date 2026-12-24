"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { useBroker } from "@/context/BrokerContext";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const { t } = useBroker();

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200/80 pb-5">
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-neutral-400"
        >
          <Link href="/" className="hover:text-neutral-700 transition-colors">
            {t.nav.dashboard}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-neutral-700">{title}</span>
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs font-medium text-neutral-500">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

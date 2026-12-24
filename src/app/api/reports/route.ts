import { NextResponse } from "next/server";
import { db } from "@/db";
import { deals, properties } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireAuth } from "@/lib/api-utils";

export async function GET() {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const [allDeals, activeProps] = await Promise.all([
    db
      .select()
      .from(deals)
      .where(eq(deals.brokerId, broker!.id))
      .orderBy(desc(deals.dealDate)),
    db
      .select({ id: properties.id })
      .from(properties)
      .where(
        and(
          eq(properties.brokerId, broker!.id),
          eq(properties.status, "available")
        )
      ),
  ]);

  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

  const monthlyMap = new Map<
    string,
    {
      month: string;
      closedDeals: number;
      dealVolume: number;
      commissionReceived: number;
      commissionPending: number;
    }
  >();

  let totalDeals = 0;
  let totalReceived = 0;
  let totalPending = 0;
  let thisMonthDeals = 0;
  let thisMonthReceived = 0;
  let thisMonthPending = 0;

  for (const d of allDeals) {
    const month = d.dealDate.slice(0, 7);
    const recv = Number(d.receivedAmount);
    const pend = Number(d.pendingAmount);
    const val = Number(d.dealValue);

    totalDeals += 1;
    totalReceived += recv;
    totalPending += pend;

    if (month === currentMonth) {
      thisMonthDeals += 1;
      thisMonthReceived += recv;
      thisMonthPending += pend;
    }

    const entry = monthlyMap.get(month) ?? {
      month,
      closedDeals: 0,
      dealVolume: 0,
      commissionReceived: 0,
      commissionPending: 0,
    };
    entry.closedDeals += 1;
    entry.dealVolume += val;
    entry.commissionReceived += recv;
    entry.commissionPending += pend;
    monthlyMap.set(month, entry);
  }

  return NextResponse.json({
    summary: {
      activeProperties: activeProps.length,
      totalClosedDeals: totalDeals,
      totalCommissionReceived: totalReceived,
      totalCommissionPending: totalPending,
      thisMonthDeals,
      thisMonthReceived,
      thisMonthPending,
    },
    monthly: Array.from(monthlyMap.values()).sort((a, b) =>
      b.month.localeCompare(a.month)
    ),
  });
}

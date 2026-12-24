import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  properties,
  leads,
  siteVisits,
  customers,
  notifications,
  deals,
} from "@/db/schema";
import { and, desc, eq, gte, lte, ne } from "drizzle-orm";
import { requireAuth } from "@/lib/api-utils";

export async function GET() {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const today = new Date().toISOString().split("T")[0];

  const [
    activePropertiesList,
    allLeads,
    upcomingVisitsList,
    recentNotifications,
    allDeals,
  ] = await Promise.all([
    db
      .select({ id: properties.id })
      .from(properties)
      .where(
        and(
          eq(properties.brokerId, broker!.id),
          eq(properties.status, "available")
        )
      ),
    db
      .select({
        id: leads.id,
        enquiryDate: leads.enquiryDate,
        source: leads.source,
        status: leads.status,
        notes: leads.notes,
        nextFollowupDate: leads.nextFollowupDate,
        customerId: customers.id,
        customerName: customers.name,
        customerPhone: customers.phone,
        propertyId: properties.id,
        propertyTitle: properties.title,
      })
      .from(leads)
      .innerJoin(customers, eq(leads.customerId, customers.id))
      .leftJoin(properties, eq(leads.propertyId, properties.id))
      .where(eq(leads.brokerId, broker!.id))
      .orderBy(desc(leads.createdAt)),
    db
      .select({
        id: siteVisits.id,
        visitDate: siteVisits.visitDate,
        visitTime: siteVisits.visitTime,
        status: siteVisits.status,
        notes: siteVisits.notes,
        customerName: customers.name,
        customerPhone: customers.phone,
        propertyTitle: properties.title,
        propertyLocation: properties.location,
      })
      .from(siteVisits)
      .innerJoin(customers, eq(siteVisits.customerId, customers.id))
      .innerJoin(properties, eq(siteVisits.propertyId, properties.id))
      .where(
        and(
          eq(siteVisits.brokerId, broker!.id),
          eq(siteVisits.status, "scheduled"),
          gte(siteVisits.visitDate, today)
        )
      )
      .orderBy(siteVisits.visitDate, siteVisits.visitTime)
      .limit(8),
    db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.brokerId, broker!.id),
          eq(notifications.isRead, false)
        )
      )
      .orderBy(desc(notifications.createdAt))
      .limit(5),
    db
      .select({
        receivedAmount: deals.receivedAmount,
        pendingAmount: deals.pendingAmount,
      })
      .from(deals)
      .where(eq(deals.brokerId, broker!.id)),
  ]);

  const pipeline = {
    new: allLeads.filter((l) => l.status === "new").length,
    contacted: allLeads.filter((l) => l.status === "contacted").length,
    interested: allLeads.filter((l) => l.status === "interested").length,
    visit_scheduled: allLeads.filter((l) => l.status === "visit_scheduled").length,
    closed: allLeads.filter((l) => l.status === "closed").length,
  };

  const commission = allDeals.reduce(
    (acc, d) => ({
      received: acc.received + Number(d.receivedAmount),
      pending: acc.pending + Number(d.pendingAmount),
      totalDeals: acc.totalDeals + 1,
    }),
    { received: 0, pending: 0, totalDeals: 0 }
  );

  const newEnquiriesCount = allLeads.filter((l) => l.status === "new").length;
  const followupsDue = allLeads.filter(
    (l) =>
      l.nextFollowupDate &&
      l.nextFollowupDate <= today &&
      l.status !== "closed" &&
      l.status !== "lost"
  );

  return NextResponse.json({
    stats: {
      activeProperties: activePropertiesList.length,
      newEnquiries: newEnquiriesCount,
      followupsToday: followupsDue.length,
      upcomingVisits: upcomingVisitsList.length,
    },
    pipeline,
    commission,
    followupsDue: followupsDue.map((f) => ({
      ...f,
      isOverdue: f.nextFollowupDate! < today,
    })),
    upcomingVisits: upcomingVisitsList,
    recentEnquiries: allLeads.slice(0, 6),
    notifications: recentNotifications,
  });
}

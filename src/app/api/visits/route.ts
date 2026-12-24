import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers, properties, siteVisits } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireAuth, jsonError } from "@/lib/api-utils";
import { siteVisitSchema } from "@/lib/validation";

export async function GET() {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const rows = await db
    .select({
      id: siteVisits.id,
      customerId: siteVisits.customerId,
      propertyId: siteVisits.propertyId,
      visitDate: siteVisits.visitDate,
      visitTime: siteVisits.visitTime,
      status: siteVisits.status,
      notes: siteVisits.notes,
      createdAt: siteVisits.createdAt,
      customerName: customers.name,
      customerPhone: customers.phone,
      propertyTitle: properties.title,
      propertyLocation: properties.location,
    })
    .from(siteVisits)
    .innerJoin(customers, eq(siteVisits.customerId, customers.id))
    .innerJoin(properties, eq(siteVisits.propertyId, properties.id))
    .where(eq(siteVisits.brokerId, broker!.id))
    .orderBy(desc(siteVisits.visitDate), siteVisits.visitTime);

  return NextResponse.json({ visits: rows });
}

export async function POST(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = siteVisitSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid visit data");
    }

    const d = parsed.data;
    const [[cust], [prop]] = await Promise.all([
      db
        .select({ id: customers.id })
        .from(customers)
        .where(
          and(eq(customers.id, d.customerId), eq(customers.brokerId, broker!.id))
        )
        .limit(1),
      db
        .select({ id: properties.id })
        .from(properties)
        .where(
          and(eq(properties.id, d.propertyId), eq(properties.brokerId, broker!.id))
        )
        .limit(1),
    ]);

    if (!cust || !prop) {
      return jsonError("Customer or property not found", 404);
    }

    const [existingVisit] = await db
      .select({ id: siteVisits.id })
      .from(siteVisits)
      .where(
        and(
          eq(siteVisits.brokerId, broker!.id),
          eq(siteVisits.customerId, d.customerId),
          eq(siteVisits.propertyId, d.propertyId),
          eq(siteVisits.visitDate, d.visitDate),
          eq(siteVisits.visitTime, d.visitTime)
        )
      )
      .limit(1);

    if (existingVisit) {
      return jsonError(
        "This site visit is already scheduled for that date and time.",
        409
      );
    }

    const [created] = await db
      .insert(siteVisits)
      .values({
        brokerId: broker!.id,
        customerId: d.customerId,
        propertyId: d.propertyId,
        visitDate: d.visitDate,
        visitTime: d.visitTime,
        status: d.status,
        notes: d.notes,
      })
      .returning();

    return NextResponse.json({ visit: created }, { status: 201 });
  } catch {
    return jsonError("Failed to schedule site visit", 500);
  }
}

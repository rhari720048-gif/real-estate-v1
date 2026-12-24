import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers, deals, properties } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireAuth, jsonError, getClientIp } from "@/lib/api-utils";
import { dealSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const rows = await db
    .select({
      id: deals.id,
      customerId: deals.customerId,
      propertyId: deals.propertyId,
      dealDate: deals.dealDate,
      dealValue: deals.dealValue,
      commissionType: deals.commissionType,
      commissionRate: deals.commissionRate,
      agreedCommission: deals.agreedCommission,
      receivedAmount: deals.receivedAmount,
      pendingAmount: deals.pendingAmount,
      paymentStatus: deals.paymentStatus,
      notes: deals.notes,
      createdAt: deals.createdAt,
      customerName: customers.name,
      customerPhone: customers.phone,
      propertyTitle: properties.title,
      propertyLocation: properties.location,
      transactionType: properties.transactionType,
    })
    .from(deals)
    .innerJoin(customers, eq(deals.customerId, customers.id))
    .innerJoin(properties, eq(deals.propertyId, properties.id))
    .where(eq(deals.brokerId, broker!.id))
    .orderBy(desc(deals.dealDate));

  return NextResponse.json({ deals: rows });
}

export async function POST(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = dealSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid deal data");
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
        .select({ id: properties.id, transactionType: properties.transactionType })
        .from(properties)
        .where(
          and(eq(properties.id, d.propertyId), eq(properties.brokerId, broker!.id))
        )
        .limit(1),
    ]);

    if (!cust || !prop) {
      return jsonError("Customer or property not found", 404);
    }

    const [existingDeal] = await db
      .select({ id: deals.id })
      .from(deals)
      .where(
        and(eq(deals.brokerId, broker!.id), eq(deals.propertyId, d.propertyId))
      )
      .limit(1);

    if (existingDeal) {
      return jsonError(
        "A deal for this property has already been recorded.",
        409
      );
    }

    const agreed = d.agreedCommission;
    const received = Math.min(d.receivedAmount, agreed);
    const pending = Math.max(0, agreed - received);
    const paymentStatus =
      pending === 0 ? "paid" : received > 0 ? "partial" : "pending";

    const [created] = await db
      .insert(deals)
      .values({
        brokerId: broker!.id,
        customerId: d.customerId,
        propertyId: d.propertyId,
        dealDate: d.dealDate,
        dealValue: String(d.dealValue),
        commissionType: d.commissionType,
        commissionRate: String(d.commissionRate),
        agreedCommission: String(agreed),
        receivedAmount: String(received),
        pendingAmount: String(pending),
        paymentStatus,
        notes: d.notes,
      })
      .returning();

    // Update property status to sold or rented
    const nextStatus = prop.transactionType === "rent" ? "rented" : "sold";
    await db
      .update(properties)
      .set({ status: nextStatus, updatedAt: new Date() })
      .where(
        and(eq(properties.id, d.propertyId), eq(properties.brokerId, broker!.id))
      );

    await logAudit({
      brokerId: broker!.id,
      action: "CREATE_DEAL",
      entity: "deal",
      entityId: created.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ deal: created }, { status: 201 });
  } catch {
    return jsonError("Failed to record deal", 500);
  }
}

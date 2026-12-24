import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers, leads, notifications, properties } from "@/db/schema";
import { and, desc, eq, isNull } from "drizzle-orm";
import { requireAuth, jsonError, getClientIp } from "@/lib/api-utils";
import { leadSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim() ?? "";

  const conditions = [eq(leads.brokerId, broker!.id)];
  if (status && status !== "all") {
    conditions.push(eq(leads.status, status));
  }

  const rows = await db
    .select({
      id: leads.id,
      customerId: leads.customerId,
      propertyId: leads.propertyId,
      enquiryDate: leads.enquiryDate,
      source: leads.source,
      status: leads.status,
      notes: leads.notes,
      nextFollowupDate: leads.nextFollowupDate,
      createdAt: leads.createdAt,
      customerName: customers.name,
      customerPhone: customers.phone,
      customerType: customers.customerType,
      propertyTitle: properties.title,
      propertyLocation: properties.location,
    })
    .from(leads)
    .innerJoin(customers, eq(leads.customerId, customers.id))
    .leftJoin(properties, eq(leads.propertyId, properties.id))
    .where(and(...conditions))
    .orderBy(desc(leads.createdAt));

  return NextResponse.json({ leads: rows });
}

export async function POST(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid lead data");
    }

    const d = parsed.data;
    const [cust] = await db
      .select({ id: customers.id, name: customers.name })
      .from(customers)
      .where(
        and(eq(customers.id, d.customerId), eq(customers.brokerId, broker!.id))
      )
      .limit(1);

    if (!cust) return jsonError("Customer not found", 404);

    if (d.propertyId) {
      const [prop] = await db
        .select({ id: properties.id })
        .from(properties)
        .where(
          and(
            eq(properties.id, d.propertyId),
            eq(properties.brokerId, broker!.id)
          )
        )
        .limit(1);
      if (!prop) return jsonError("Property not found", 404);
    }

    const today = new Date().toISOString().split("T")[0];
    const enquiryDate = d.enquiryDate ?? today;

    const [existingLead] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(
        and(
          eq(leads.brokerId, broker!.id),
          eq(leads.customerId, d.customerId),
          eq(leads.enquiryDate, enquiryDate),
          d.propertyId
            ? eq(leads.propertyId, d.propertyId)
            : isNull(leads.propertyId)
        )
      )
      .limit(1);

    if (existingLead) {
      return jsonError(
        "An enquiry for this customer and date already exists.",
        409
      );
    }

    const [created] = await db
      .insert(leads)
      .values({
        brokerId: broker!.id,
        customerId: d.customerId,
        propertyId: d.propertyId ?? null,
        enquiryDate,
        source: d.source,
        status: d.status,
        notes: d.notes,
        nextFollowupDate: d.nextFollowupDate ?? null,
      })
      .returning();

    if (d.nextFollowupDate) {
      await db.insert(notifications).values({
        brokerId: broker!.id,
        title: "Follow-up Scheduled",
        message: `Follow-up with ${cust.name} set for ${d.nextFollowupDate}.`,
        type: "followup",
        link: "/leads",
      });
    }

    await logAudit({
      brokerId: broker!.id,
      action: "CREATE_LEAD",
      entity: "lead",
      entityId: created.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ lead: created }, { status: 201 });
  } catch {
    return jsonError("Failed to create lead", 500);
  }
}

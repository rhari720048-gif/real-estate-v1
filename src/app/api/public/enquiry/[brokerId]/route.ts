import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  brokers,
  customers,
  leads,
  notifications,
  properties,
} from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getClientIp, jsonError, parseId } from "@/lib/api-utils";
import { publicEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ brokerId: string }> }
) {
  const { brokerId: rawId } = await context.params;
  const brokerId = parseId(rawId);
  if (!brokerId) return jsonError("Invalid broker link", 400);

  const [broker] = await db
    .select({
      id: brokers.id,
      name: brokers.name,
      businessName: brokers.businessName,
      phone: brokers.phone,
      enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
    })
    .from(brokers)
    .where(eq(brokers.id, brokerId))
    .limit(1);

  if (!broker || !broker.enquiryIntakeEnabled) {
    return jsonError("Enquiry intake is not available", 404);
  }

  const availableProps = await db
    .select({
      id: properties.id,
      title: properties.title,
      propertyType: properties.propertyType,
      transactionType: properties.transactionType,
      price: properties.price,
      location: properties.location,
    })
    .from(properties)
    .where(
      and(eq(properties.brokerId, brokerId), eq(properties.status, "available"))
    );

  return NextResponse.json({ broker, properties: availableProps });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ brokerId: string }> }
) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`public-enquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many submissions. Please wait a minute.", 429);
  }

  const { brokerId: rawId } = await context.params;
  const brokerId = parseId(rawId);
  if (!brokerId) return jsonError("Invalid broker link", 400);

  const [broker] = await db
    .select({
      id: brokers.id,
      enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
    })
    .from(brokers)
    .where(eq(brokers.id, brokerId))
    .limit(1);

  if (!broker || !broker.enquiryIntakeEnabled) {
    return jsonError("Enquiry intake is disabled", 404);
  }

  try {
    const body = await req.json();
    const parsed = publicEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid enquiry");
    }

    const d = parsed.data;

    // Automation: Enquiry -> Customer saved/updated -> Lead created -> Broker notified
    const [existingCustomer] = await db
      .select()
      .from(customers)
      .where(
        and(eq(customers.brokerId, brokerId), eq(customers.phone, d.phone))
      )
      .limit(1);

    let customerId: number;
    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      const [newCust] = await db
        .insert(customers)
        .values({
          brokerId,
          name: d.name,
          phone: d.phone,
          customerType: d.customerType,
          budgetMax: d.budgetMax != null ? String(d.budgetMax) : null,
          preferredLocation: d.preferredLocation,
          requirementNotes: d.notes,
        })
        .returning({ id: customers.id });
      customerId = newCust.id;
    }

    const today = new Date().toISOString().split("T")[0];
    const [lead] = await db
      .insert(leads)
      .values({
        brokerId,
        customerId,
        propertyId: d.propertyId ?? null,
        enquiryDate: today,
        source: "website",
        status: "new",
        notes: d.notes || "Submitted via public enquiry link",
        nextFollowupDate: today,
      })
      .returning();

    await db.insert(notifications).values({
      brokerId,
      title: "New Public Enquiry",
      message: `${d.name} (${d.phone}) submitted a new enquiry.`,
      type: "enquiry",
      link: "/leads",
    });

    return NextResponse.json({ ok: true, leadId: lead.id }, { status: 201 });
  } catch {
    return jsonError("Failed to submit enquiry", 500);
  }
}

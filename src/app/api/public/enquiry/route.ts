import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  brokers,
  customers,
  leads,
  notifications,
  properties,
} from "@/db/schema";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getClientIp, jsonError } from "@/lib/api-utils";
import { publicEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

async function getPrimaryBroker() {
  const [broker] = await db
    .select({
      id: brokers.id,
      name: brokers.name,
      businessName: brokers.businessName,
      phone: brokers.phone,
    })
    .from(brokers)
    .orderBy(asc(brokers.id))
    .limit(1);
  return broker ?? null;
}

export async function GET() {
  const broker = await getPrimaryBroker();
  if (!broker) {
    return jsonError("No properties available right now", 404);
  }

  const availableProps = await db
    .select({
      id: properties.id,
      title: properties.title,
      propertyType: properties.propertyType,
      transactionType: properties.transactionType,
      price: properties.price,
      location: properties.location,
      area: properties.area,
      bedrooms: properties.bedrooms,
      description: properties.description,
      photos: properties.photos,
    })
    .from(properties)
    .where(
      and(eq(properties.brokerId, broker.id), eq(properties.status, "available"))
    )
    .orderBy(desc(properties.createdAt));

  return NextResponse.json({ broker, properties: availableProps });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`public-enquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many submissions. Please wait a minute.", 429);
  }

  const broker = await getPrimaryBroker();
  if (!broker) {
    return jsonError("Enquiry service unavailable", 404);
  }

  try {
    const body = await req.json();
    const parsed = publicEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid enquiry");
    }

    const d = parsed.data;
    const [existingCustomer] = await db
      .select()
      .from(customers)
      .where(
        and(eq(customers.brokerId, broker.id), eq(customers.phone, d.phone))
      )
      .limit(1);

    let customerId: number;
    if (existingCustomer) {
      customerId = existingCustomer.id;
    } else {
      const [newCust] = await db
        .insert(customers)
        .values({
          brokerId: broker.id,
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
    const [existingLead] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(
        and(
          eq(leads.brokerId, broker.id),
          eq(leads.customerId, customerId),
          eq(leads.enquiryDate, today),
          d.propertyId != null
            ? eq(leads.propertyId, d.propertyId)
            : isNull(leads.propertyId)
        )
      )
      .limit(1);

    if (existingLead) {
      return jsonError(
        "We already received your enquiry for this property today. Our broker will contact you shortly.",
        409
      );
    }

    const [lead] = await db
      .insert(leads)
      .values({
        brokerId: broker.id,
        customerId,
        propertyId: d.propertyId ?? null,
        enquiryDate: today,
        source: "website",
        status: "new",
        notes: d.notes || "Submitted via customer landing page",
        nextFollowupDate: today,
      })
      .returning();

    await db.insert(notifications).values({
      brokerId: broker.id,
      title: "New Customer Enquiry",
      message: `${d.name} (${d.phone}) submitted a property enquiry.`,
      type: "enquiry",
      link: "/leads",
    });

    return NextResponse.json({ ok: true, leadId: lead.id }, { status: 201 });
  } catch {
    return jsonError("Failed to submit enquiry", 500);
  }
}

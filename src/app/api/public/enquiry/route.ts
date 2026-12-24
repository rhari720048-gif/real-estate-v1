import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  brokers,
  customers,
  leads,
  notifications,
  properties,
} from "@/db/schema";
import { and, asc, eq } from "drizzle-orm";
import { getClientIp, jsonError } from "@/lib/api-utils";
import { publicEnquirySchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";

async function getPrimaryPublicBroker() {
  const [broker] = await db
    .select({
      id: brokers.id,
      name: brokers.name,
      businessName: brokers.businessName,
      phone: brokers.phone,
      enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
    })
    .from(brokers)
    .where(eq(brokers.enquiryIntakeEnabled, true))
    .orderBy(asc(brokers.id))
    .limit(1);
  return broker ?? null;
}

export async function GET() {
  const broker = await getPrimaryPublicBroker();
  if (!broker) {
    return jsonError("Public enquiry is currently unavailable", 404);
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
      photos: properties.photos,
    })
    .from(properties)
    .where(
      and(eq(properties.brokerId, broker.id), eq(properties.status, "available"))
    );

  return NextResponse.json({ broker, properties: availableProps });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`public-enquiry:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many submissions. Please wait a minute.", 429);
  }

  const broker = await getPrimaryPublicBroker();
  if (!broker) {
    return jsonError("Enquiry intake is disabled", 404);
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
    const [lead] = await db
      .insert(leads)
      .values({
        brokerId: broker.id,
        customerId,
        propertyId: d.propertyId ?? null,
        enquiryDate: today,
        source: "website",
        status: "new",
        notes: d.notes || "Submitted via website enquiry form",
        nextFollowupDate: today,
      })
      .returning();

    await db.insert(notifications).values({
      brokerId: broker.id,
      title: "New Website Enquiry",
      message: `${d.name} (${d.phone}) submitted an enquiry on your website.`,
      type: "enquiry",
      link: "/leads",
    });

    return NextResponse.json({ ok: true, leadId: lead.id }, { status: 201 });
  } catch {
    return jsonError("Failed to submit enquiry", 500);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers, leads } from "@/db/schema";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { requireAuth, jsonError, getClientIp } from "@/lib/api-utils";
import { customerSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() ?? "";
  const customerType = searchParams.get("customerType")?.trim() ?? "";

  const conditions = [eq(customers.brokerId, broker!.id)];
  if (customerType && customerType !== "all") {
    conditions.push(eq(customers.customerType, customerType));
  }
  if (search) {
    conditions.push(
      or(
        ilike(customers.name, `%${search}%`),
        ilike(customers.phone, `%${search}%`),
        ilike(customers.preferredLocation, `%${search}%`)
      )!
    );
  }

  const rows = await db
    .select()
    .from(customers)
    .where(and(...conditions))
    .orderBy(desc(customers.createdAt));

  const brokerLeads = await db
    .select({
      id: leads.id,
      customerId: leads.customerId,
      status: leads.status,
      source: leads.source,
      nextFollowupDate: leads.nextFollowupDate,
    })
    .from(leads)
    .where(eq(leads.brokerId, broker!.id));

  const enriched = rows.map((c) => ({
    ...c,
    leads: brokerLeads.filter((l) => l.customerId === c.id),
  }));

  return NextResponse.json({ customers: enriched });
}

export async function POST(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = customerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid customer data");
    }

    const d = parsed.data;
    const [existing] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(
        and(eq(customers.brokerId, broker!.id), eq(customers.phone, d.phone))
      )
      .limit(1);

    if (existing) {
      return jsonError("A customer with this phone number already exists.", 409);
    }

    const [created] = await db
      .insert(customers)
      .values({
        brokerId: broker!.id,
        name: d.name,
        phone: d.phone,
        customerType: d.customerType,
        budgetMin: d.budgetMin != null ? String(d.budgetMin) : null,
        budgetMax: d.budgetMax != null ? String(d.budgetMax) : null,
        preferredLocation: d.preferredLocation,
        preferredPropertyType: d.preferredPropertyType,
        requirementNotes: d.requirementNotes,
      })
      .returning();

    await logAudit({
      brokerId: broker!.id,
      action: "CREATE_CUSTOMER",
      entity: "customer",
      entityId: created.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ customer: created }, { status: 201 });
  } catch {
    return jsonError("Failed to create customer", 500);
  }
}

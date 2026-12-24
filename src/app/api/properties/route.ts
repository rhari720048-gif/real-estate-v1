import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { requireAuth, jsonError, getClientIp } from "@/lib/api-utils";
import { propertySchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() ?? "";
  const status = searchParams.get("status")?.trim() ?? "";
  const transactionType = searchParams.get("transactionType")?.trim() ?? "";
  const propertyType = searchParams.get("propertyType")?.trim() ?? "";

  const conditions = [eq(properties.brokerId, broker!.id)];

  if (status && status !== "all") {
    conditions.push(eq(properties.status, status));
  }
  if (transactionType && transactionType !== "all") {
    conditions.push(eq(properties.transactionType, transactionType));
  }
  if (propertyType && propertyType !== "all") {
    conditions.push(eq(properties.propertyType, propertyType));
  }
  if (search) {
    conditions.push(
      or(
        ilike(properties.title, `%${search}%`),
        ilike(properties.location, `%${search}%`),
        ilike(properties.description, `%${search}%`)
      )!
    );
  }

  const rows = await db
    .select()
    .from(properties)
    .where(and(...conditions))
    .orderBy(desc(properties.createdAt));

  return NextResponse.json({ properties: rows });
}

export async function POST(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid property data");
    }

    const d = parsed.data;
    const [existing] = await db
      .select({ id: properties.id })
      .from(properties)
      .where(
        and(
          eq(properties.brokerId, broker!.id),
          eq(properties.title, d.title),
          eq(properties.location, d.location)
        )
      )
      .limit(1);

    if (existing) {
      return jsonError(
        "A property with this title and location already exists.",
        409
      );
    }

    const [created] = await db
      .insert(properties)
      .values({
        brokerId: broker!.id,
        title: d.title,
        propertyType: d.propertyType,
        transactionType: d.transactionType,
        price: String(d.price),
        location: d.location,
        area: d.area,
        bedrooms: d.bedrooms ?? null,
        description: d.description,
        photos: d.photos,
        status: d.status,
      })
      .returning();

    await logAudit({
      brokerId: broker!.id,
      action: "CREATE_PROPERTY",
      entity: "property",
      entityId: created.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ property: created }, { status: 201 });
  } catch {
    return jsonError("Failed to create property", 500);
  }
}

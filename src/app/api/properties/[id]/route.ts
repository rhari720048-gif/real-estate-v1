import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { properties } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId, getClientIp } from "@/lib/api-utils";
import { propertySchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid property ID", 400);

  const [property] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.id, id), eq(properties.brokerId, broker!.id)))
    .limit(1);

  if (!property) return jsonError("Property not found", 404);
  return NextResponse.json({ property });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid property ID", 400);

  try {
    const body = await req.json();
    const parsed = propertySchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid data");
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (d.title !== undefined) updateData.title = d.title;
    if (d.propertyType !== undefined) updateData.propertyType = d.propertyType;
    if (d.transactionType !== undefined) updateData.transactionType = d.transactionType;
    if (d.price !== undefined) updateData.price = String(d.price);
    if (d.location !== undefined) updateData.location = d.location;
    if (d.area !== undefined) updateData.area = d.area;
    if (d.bedrooms !== undefined) updateData.bedrooms = d.bedrooms;
    if (d.description !== undefined) updateData.description = d.description;
    if (d.photos !== undefined) updateData.photos = d.photos;
    if (d.status !== undefined) updateData.status = d.status;

    const [updated] = await db
      .update(properties)
      .set(updateData)
      .where(and(eq(properties.id, id), eq(properties.brokerId, broker!.id)))
      .returning();

    if (!updated) return jsonError("Property not found", 404);

    await logAudit({
      brokerId: broker!.id,
      action: "UPDATE_PROPERTY",
      entity: "property",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ property: updated });
  } catch {
    return jsonError("Failed to update property", 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid property ID", 400);

  const [deleted] = await db
    .delete(properties)
    .where(and(eq(properties.id, id), eq(properties.brokerId, broker!.id)))
    .returning({ id: properties.id });

  if (!deleted) return jsonError("Property not found", 404);

  await logAudit({
    brokerId: broker!.id,
    action: "DELETE_PROPERTY",
    entity: "property",
    entityId: id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

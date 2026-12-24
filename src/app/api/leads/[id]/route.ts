import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { leads } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId } from "@/lib/api-utils";
import { leadSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid lead ID", 400);

  try {
    const body = await req.json();
    const parsed = leadSchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid data");
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (d.propertyId !== undefined) updateData.propertyId = d.propertyId;
    if (d.source !== undefined) updateData.source = d.source;
    if (d.status !== undefined) updateData.status = d.status;
    if (d.notes !== undefined) updateData.notes = d.notes;
    if (d.nextFollowupDate !== undefined)
      updateData.nextFollowupDate = d.nextFollowupDate;

    const [updated] = await db
      .update(leads)
      .set(updateData)
      .where(and(eq(leads.id, id), eq(leads.brokerId, broker!.id)))
      .returning();

    if (!updated) return jsonError("Lead not found", 404);
    return NextResponse.json({ lead: updated });
  } catch {
    return jsonError("Failed to update lead", 500);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid lead ID", 400);

  const [deleted] = await db
    .delete(leads)
    .where(and(eq(leads.id, id), eq(leads.brokerId, broker!.id)))
    .returning({ id: leads.id });

  if (!deleted) return jsonError("Lead not found", 404);
  return NextResponse.json({ ok: true });
}

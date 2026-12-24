import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { siteVisits } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId } from "@/lib/api-utils";
import { siteVisitSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid visit ID", 400);

  try {
    const body = await req.json();
    const parsed = siteVisitSchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid data");
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = {};
    if (d.visitDate !== undefined) updateData.visitDate = d.visitDate;
    if (d.visitTime !== undefined) updateData.visitTime = d.visitTime;
    if (d.status !== undefined) updateData.status = d.status;
    if (d.notes !== undefined) updateData.notes = d.notes;

    const [updated] = await db
      .update(siteVisits)
      .set(updateData)
      .where(and(eq(siteVisits.id, id), eq(siteVisits.brokerId, broker!.id)))
      .returning();

    if (!updated) return jsonError("Site visit not found", 404);
    return NextResponse.json({ visit: updated });
  } catch {
    return jsonError("Failed to update site visit", 500);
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
  if (!id) return jsonError("Invalid visit ID", 400);

  const [deleted] = await db
    .delete(siteVisits)
    .where(and(eq(siteVisits.id, id), eq(siteVisits.brokerId, broker!.id)))
    .returning({ id: siteVisits.id });

  if (!deleted) return jsonError("Site visit not found", 404);
  return NextResponse.json({ ok: true });
}

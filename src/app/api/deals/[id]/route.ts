import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { deals } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId } from "@/lib/api-utils";
import { z } from "zod";

const updateDealPaymentSchema = z.object({
  receivedAmount: z.coerce.number().min(0),
  notes: z.string().trim().max(1000).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid deal ID", 400);

  try {
    const body = await req.json();
    const parsed = updateDealPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid data");
    }

    const [existing] = await db
      .select()
      .from(deals)
      .where(and(eq(deals.id, id), eq(deals.brokerId, broker!.id)))
      .limit(1);

    if (!existing) return jsonError("Deal not found", 404);

    const agreed = Number(existing.agreedCommission);
    const received = Math.min(parsed.data.receivedAmount, agreed);
    const pending = Math.max(0, agreed - received);
    const paymentStatus =
      pending === 0 ? "paid" : received > 0 ? "partial" : "pending";

    const [updated] = await db
      .update(deals)
      .set({
        receivedAmount: String(received),
        pendingAmount: String(pending),
        paymentStatus,
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      })
      .where(and(eq(deals.id, id), eq(deals.brokerId, broker!.id)))
      .returning();

    return NextResponse.json({ deal: updated });
  } catch {
    return jsonError("Failed to update deal payment", 500);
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
  if (!id) return jsonError("Invalid deal ID", 400);

  const [deleted] = await db
    .delete(deals)
    .where(and(eq(deals.id, id), eq(deals.brokerId, broker!.id)))
    .returning({ id: deals.id });

  if (!deleted) return jsonError("Deal not found", 404);
  return NextResponse.json({ ok: true });
}

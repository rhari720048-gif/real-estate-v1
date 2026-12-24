import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId, getClientIp } from "@/lib/api-utils";
import { customerSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return jsonError("Invalid customer ID", 400);

  try {
    const body = await req.json();
    const parsed = customerSchema.partial().safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid data");
    }

    const d = parsed.data;
    const updateData: Record<string, unknown> = {};
    if (d.name !== undefined) updateData.name = d.name;
    if (d.phone !== undefined) updateData.phone = d.phone;
    if (d.customerType !== undefined) updateData.customerType = d.customerType;
    if (d.budgetMin !== undefined)
      updateData.budgetMin = d.budgetMin != null ? String(d.budgetMin) : null;
    if (d.budgetMax !== undefined)
      updateData.budgetMax = d.budgetMax != null ? String(d.budgetMax) : null;
    if (d.preferredLocation !== undefined)
      updateData.preferredLocation = d.preferredLocation;
    if (d.preferredPropertyType !== undefined)
      updateData.preferredPropertyType = d.preferredPropertyType;
    if (d.requirementNotes !== undefined)
      updateData.requirementNotes = d.requirementNotes;

    const [updated] = await db
      .update(customers)
      .set(updateData)
      .where(and(eq(customers.id, id), eq(customers.brokerId, broker!.id)))
      .returning();

    if (!updated) return jsonError("Customer not found", 404);
    return NextResponse.json({ customer: updated });
  } catch {
    return jsonError("Failed to update customer", 500);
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
  if (!id) return jsonError("Invalid customer ID", 400);

  const [deleted] = await db
    .delete(customers)
    .where(and(eq(customers.id, id), eq(customers.brokerId, broker!.id)))
    .returning({ id: customers.id });

  if (!deleted) return jsonError("Customer not found", 404);

  await logAudit({
    brokerId: broker!.id,
    action: "DELETE_CUSTOMER",
    entity: "customer",
    entityId: id,
    ipAddress: getClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

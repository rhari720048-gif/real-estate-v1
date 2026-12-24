import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { brokers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, jsonError, getClientIp } from "@/lib/api-utils";
import { settingsSchema } from "@/lib/validation";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const { broker, response } = await requireAuth();
  if (response) return response;
  return NextResponse.json({ broker });
}

export async function PATCH(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  try {
    const body = await req.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid settings");
    }

    const d = parsed.data;
    const [updated] = await db
      .update(brokers)
      .set({
        name: d.name,
        phone: d.phone,
        businessName: d.businessName,
        language: d.language,
        enquiryIntakeEnabled: d.enquiryIntakeEnabled,
        updatedAt: new Date(),
      })
      .where(eq(brokers.id, broker!.id))
      .returning({
        id: brokers.id,
        name: brokers.name,
        email: brokers.email,
        phone: brokers.phone,
        businessName: brokers.businessName,
        language: brokers.language,
        enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
      });

    await logAudit({
      brokerId: broker!.id,
      action: "UPDATE_SETTINGS",
      entity: "broker",
      entityId: broker!.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ broker: updated });
  } catch {
    return jsonError("Failed to update settings", 500);
  }
}

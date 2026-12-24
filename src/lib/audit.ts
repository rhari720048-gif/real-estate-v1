import { db } from "@/db";
import { auditLogs } from "@/db/schema";

export async function logAudit(params: {
  brokerId?: number | null;
  action: string;
  entity: string;
  entityId?: number | null;
  ipAddress?: string;
  details?: string;
}) {
  try {
    await db.insert(auditLogs).values({
      brokerId: params.brokerId ?? null,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? null,
      ipAddress: params.ipAddress ?? "unknown",
      details: params.details ?? "",
    });
  } catch {
    // Non-blocking audit log
  }
}

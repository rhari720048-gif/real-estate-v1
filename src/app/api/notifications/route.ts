import { NextResponse } from "next/server";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/api-utils";

export async function PATCH() {
  const { broker, response } = await requireAuth();
  if (response) return response;

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.brokerId, broker!.id));

  return NextResponse.json({ ok: true });
}

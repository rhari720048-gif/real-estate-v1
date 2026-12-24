import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { brokers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { registerSchema } from "@/lib/validation";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, jsonError } from "@/lib/api-utils";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many registration attempts. Please try again later.", 429);
  }

  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }

    const { name, email, password, phone, businessName, language } = parsed.data;

    const existing = await db
      .select({ id: brokers.id })
      .from(brokers)
      .where(eq(brokers.email, email))
      .limit(1);

    if (existing.length > 0) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [created] = await db
      .insert(brokers)
      .values({
        name,
        email,
        passwordHash,
        phone,
        businessName: businessName || "GEN-Z Realty",
        language,
        enquiryIntakeEnabled: true,
      })
      .returning({
        id: brokers.id,
        name: brokers.name,
        email: brokers.email,
        phone: brokers.phone,
        businessName: brokers.businessName,
        language: brokers.language,
        enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
      });

    const token = await signSessionToken({
      brokerId: created.id,
      email: created.email,
    });
    await setSessionCookie(token);

    await logAudit({
      brokerId: created.id,
      action: "REGISTER",
      entity: "broker",
      entityId: created.id,
      ipAddress: ip,
    });

    return NextResponse.json({ broker: created }, { status: 201 });
  } catch {
    return jsonError("Failed to create account.", 500);
  }
}

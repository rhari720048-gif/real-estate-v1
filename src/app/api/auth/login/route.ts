import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { brokers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { loginSchema } from "@/lib/validation";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, jsonError } from "@/lib/api-utils";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many login attempts. Please wait a minute.", 429);
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.issues[0]?.message ?? "Invalid credentials", 400);
    }

    const { email, password } = parsed.data;

    const [broker] = await db
      .select()
      .from(brokers)
      .where(eq(brokers.email, email))
      .limit(1);

    if (!broker) {
      await logAudit({
        action: "LOGIN_FAILED",
        entity: "broker",
        ipAddress: ip,
        details: `Unknown email: ${email}`,
      });
      return jsonError("Invalid email or password.", 401);
    }

    const valid = await bcrypt.compare(password, broker.passwordHash);
    if (!valid) {
      await logAudit({
        brokerId: broker.id,
        action: "LOGIN_FAILED",
        entity: "broker",
        entityId: broker.id,
        ipAddress: ip,
      });
      return jsonError("Invalid email or password.", 401);
    }

    const token = await signSessionToken({
      brokerId: broker.id,
      email: broker.email,
    });
    await setSessionCookie(token);

    await logAudit({
      brokerId: broker.id,
      action: "LOGIN_SUCCESS",
      entity: "broker",
      entityId: broker.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      broker: {
        id: broker.id,
        name: broker.name,
        email: broker.email,
        phone: broker.phone,
        businessName: broker.businessName,
        language: broker.language,
        enquiryIntakeEnabled: broker.enquiryIntakeEnabled,
      },
    });
  } catch {
    return jsonError("Authentication failed.", 500);
  }
}

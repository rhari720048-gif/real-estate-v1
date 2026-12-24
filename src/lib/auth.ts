import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { db } from "@/db";
import { brokers } from "@/db/schema";
import { eq } from "drizzle-orm";

const COOKIE_NAME = "genz_broker_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim().replace(/^["']|["']$/g, "");
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  brokerId: number;
  email: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ brokerId: payload.brokerId, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.brokerId !== "number" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }
    return { brokerId: payload.brokerId, email: payload.email };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedBroker() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const [broker] = await db
    .select({
      id: brokers.id,
      name: brokers.name,
      email: brokers.email,
      phone: brokers.phone,
      businessName: brokers.businessName,
      language: brokers.language,
      enquiryIntakeEnabled: brokers.enquiryIntakeEnabled,
      createdAt: brokers.createdAt,
    })
    .from(brokers)
    .where(eq(brokers.id, session.brokerId))
    .limit(1);

  return broker ?? null;
}

import { NextResponse } from "next/server";
import { getAuthenticatedBroker } from "@/lib/auth";

export async function GET() {
  const broker = await getAuthenticatedBroker();
  if (!broker) {
    return NextResponse.json({ broker: null }, { status: 401 });
  }
  return NextResponse.json({ broker });
}

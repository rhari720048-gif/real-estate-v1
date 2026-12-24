import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { customers, properties } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireAuth, jsonError, parseId } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const { broker, response } = await requireAuth();
  if (response) return response;

  const { searchParams } = new URL(req.url);
  const rawCustomerId = searchParams.get("customerId");
  if (!rawCustomerId) return jsonError("customerId is required", 400);

  const customerId = parseId(rawCustomerId);
  if (!customerId) return jsonError("Invalid customerId", 400);

  const [customer] = await db
    .select()
    .from(customers)
    .where(
      and(eq(customers.id, customerId), eq(customers.brokerId, broker!.id))
    )
    .limit(1);

  if (!customer) return jsonError("Customer not found", 404);

  const availableProps = await db
    .select()
    .from(properties)
    .where(
      and(
        eq(properties.brokerId, broker!.id),
        eq(properties.status, "available")
      )
    );

  const budgetMin = customer.budgetMin ? Number(customer.budgetMin) : 0;
  const budgetMax = customer.budgetMax ? Number(customer.budgetMax) : Infinity;
  const prefLoc = customer.preferredLocation.toLowerCase().trim();
  const prefType = customer.preferredPropertyType.toLowerCase().trim();
  const expectedTx =
    customer.customerType === "tenant"
      ? "rent"
      : customer.customerType === "buyer"
        ? "sale"
        : null;

  const scored = availableProps
    .map((p) => {
      let score = 0;
      const reasons: string[] = [];
      const price = Number(p.price);

      if (expectedTx && p.transactionType === expectedTx) {
        score += 30;
        reasons.push(expectedTx === "rent" ? "For Rent" : "For Sale");
      } else if (!expectedTx) {
        score += 15;
      }

      if (price >= budgetMin && price <= budgetMax) {
        score += 35;
        reasons.push("Within Budget");
      } else if (budgetMax !== Infinity && price <= budgetMax * 1.15) {
        score += 15;
        reasons.push("Near Budget");
      }

      if (prefLoc && p.location.toLowerCase().includes(prefLoc)) {
        score += 25;
        reasons.push("Location Match");
      }

      if (prefType && p.propertyType.toLowerCase() === prefType) {
        score += 10;
        reasons.push("Type Match");
      }

      return { property: p, matchScore: score, matchReasons: reasons };
    })
    .filter((item) => item.matchScore >= 30)
    .sort((a, b) => b.matchScore - a.matchScore);

  return NextResponse.json({ customer, matches: scored });
}

import "dotenv/config";
import bcrypt from "bcryptjs";
import { db, pool } from "./index";
import {
  brokers,
  properties,
  customers,
  leads,
  siteVisits,
  deals,
  notifications,
} from "./schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding Neon PostgreSQL database...");

  const demoEmail = "demo@genzbroker.in";
  const existing = await db
    .select()
    .from(brokers)
    .where(eq(brokers.email, demoEmail))
    .limit(1);

  if (existing.length > 0) {
    console.log("Demo broker already exists. Skipping seed.");
    await pool.end();
    return;
  }

  const passwordHash = await bcrypt.hash("Demo@1234", 12);

  const [broker] = await db
    .insert(brokers)
    .values({
      name: "Karthik Sundaram",
      email: demoEmail,
      passwordHash,
      phone: "+91 98401 23456",
      businessName: "GEN-Z Neural-X Realty",
      language: "en",
      enquiryIntakeEnabled: true,
    })
    .returning();

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const twoDaysLater = new Date(Date.now() + 2 * 86400000)
    .toISOString()
    .split("T")[0];

  const insertedProperties = await db
    .insert(properties)
    .values([
      {
        brokerId: broker.id,
        title: "Skyline Emerald 3BHK Luxury Apartment",
        propertyType: "apartment",
        transactionType: "sale",
        price: "9500000",
        location: "Anna Nagar, Chennai",
        area: "1680 sq.ft",
        bedrooms: 3,
        description:
          "Corner unit with panoramic city view, covered car parking, modular kitchen, and 24/7 security.",
        photos: [
          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
        ],
        status: "available",
      },
      {
        brokerId: broker.id,
        title: "Palm Grove Independent Villa",
        propertyType: "villa",
        transactionType: "sale",
        price: "18500000",
        location: "ECR, Chennai",
        area: "2850 sq.ft",
        bedrooms: 4,
        description:
          "Beachside gated community villa with private landscaped garden, home office, and solar backup.",
        photos: [
          "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80",
        ],
        status: "available",
      },
      {
        brokerId: broker.id,
        title: "OMR Tech Corridor 2BHK Flat",
        propertyType: "apartment",
        transactionType: "rent",
        price: "32000",
        location: "Sholinganallur, OMR",
        area: "1180 sq.ft",
        bedrooms: 2,
        description:
          "Semi-furnished 2BHK ideal for IT professionals, walking distance to metro & IT parks.",
        photos: [
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
        ],
        status: "available",
      },
      {
        brokerId: broker.id,
        title: "Velachery Main Road Commercial Space",
        propertyType: "commercial",
        transactionType: "rent",
        price: "75000",
        location: "Velachery, Chennai",
        area: "1800 sq.ft",
        bedrooms: null,
        description:
          "Prime ground-floor showroom space with 40ft frontage and dedicated visitor parking.",
        photos: [
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
        ],
        status: "available",
      },
      {
        brokerId: broker.id,
        title: "Tambaram Greenfields Residential Plot",
        propertyType: "plot",
        transactionType: "sale",
        price: "5200000",
        location: "Tambaram West, Chennai",
        area: "1500 sq.ft",
        bedrooms: null,
        description:
          "CMDA approved corner plot with 30ft blacktop road and clear title documents.",
        photos: [
          "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
        ],
        status: "sold",
      },
    ])
    .returning();

  const insertedCustomers = await db
    .insert(customers)
    .values([
      {
        brokerId: broker.id,
        name: "Arjun Krishnan",
        phone: "+91 98412 55678",
        customerType: "buyer",
        budgetMin: "8000000",
        budgetMax: "11000000",
        preferredLocation: "Anna Nagar",
        preferredPropertyType: "apartment",
        requirementNotes: "Looking for 3BHK ready-to-move apartment with lift and covered parking.",
      },
      {
        brokerId: broker.id,
        name: "Priya Dharshini",
        phone: "+91 97890 11223",
        customerType: "tenant",
        budgetMin: "25000",
        budgetMax: "38000",
        preferredLocation: "OMR",
        preferredPropertyType: "apartment",
        requirementNotes: "Needs 2BHK near Sholinganallur IT park from next month.",
      },
      {
        brokerId: broker.id,
        name: "Vikramaditya Rao",
        phone: "+91 99400 88990",
        customerType: "buyer",
        budgetMin: "15000000",
        budgetMax: "22000000",
        preferredLocation: "ECR",
        preferredPropertyType: "villa",
        requirementNotes: "Interested in 4BHK sea-breeze villa for family.",
      },
      {
        brokerId: broker.id,
        name: "Senthil Nathan",
        phone: "+91 94441 77665",
        customerType: "buyer",
        budgetMin: "4500000",
        budgetMax: "6000000",
        preferredLocation: "Tambaram",
        preferredPropertyType: "plot",
        requirementNotes: "Closed deal on Tambaram Greenfields plot.",
      },
    ])
    .returning();

  await db.insert(leads).values([
    {
      brokerId: broker.id,
      customerId: insertedCustomers[0].id,
      propertyId: insertedProperties[0].id,
      enquiryDate: yesterday,
      source: "whatsapp",
      status: "interested",
      notes: "Liked the floor plan, wants to check Vastu and parking slot.",
      nextFollowupDate: today,
    },
    {
      brokerId: broker.id,
      customerId: insertedCustomers[1].id,
      propertyId: insertedProperties[2].id,
      enquiryDate: today,
      source: "website",
      status: "new",
      notes: "Submitted online enquiry for OMR 2BHK flat.",
      nextFollowupDate: today,
    },
    {
      brokerId: broker.id,
      customerId: insertedCustomers[2].id,
      propertyId: insertedProperties[1].id,
      enquiryDate: yesterday,
      source: "referral",
      status: "visit_scheduled",
      notes: "Referred by existing client. Confirmed weekend visit.",
      nextFollowupDate: tomorrow,
    },
    {
      brokerId: broker.id,
      customerId: insertedCustomers[3].id,
      propertyId: insertedProperties[4].id,
      enquiryDate: yesterday,
      source: "phone",
      status: "closed",
      notes: "Registration completed.",
      nextFollowupDate: null,
    },
  ]);

  await db.insert(siteVisits).values([
    {
      brokerId: broker.id,
      customerId: insertedCustomers[0].id,
      propertyId: insertedProperties[0].id,
      visitDate: tomorrow,
      visitTime: "10:30",
      status: "scheduled",
      notes: "Bring society maintenance sheet & floor plan.",
    },
    {
      brokerId: broker.id,
      customerId: insertedCustomers[2].id,
      propertyId: insertedProperties[1].id,
      visitDate: twoDaysLater,
      visitTime: "16:00",
      status: "scheduled",
      notes: "Meet at ECR main gate.",
    },
    {
      brokerId: broker.id,
      customerId: insertedCustomers[3].id,
      propertyId: insertedProperties[4].id,
      visitDate: yesterday,
      visitTime: "11:00",
      status: "completed",
      notes: "Customer satisfied with plot dimensions.",
    },
  ]);

  await db.insert(deals).values([
    {
      brokerId: broker.id,
      customerId: insertedCustomers[3].id,
      propertyId: insertedProperties[4].id,
      dealDate: today,
      dealValue: "5200000",
      commissionType: "percentage",
      commissionRate: "2",
      agreedCommission: "104000",
      receivedAmount: "60000",
      pendingAmount: "44000",
      paymentStatus: "partial",
      notes: "Token commission received; balance upon final patta transfer.",
    },
  ]);

  await db.insert(notifications).values([
    {
      brokerId: broker.id,
      title: "New Website Enquiry",
      message: "Priya Dharshini enquired about OMR Tech Corridor 2BHK Flat.",
      type: "enquiry",
      isRead: false,
      link: "/leads",
    },
    {
      brokerId: broker.id,
      title: "Follow-up Due Today",
      message: "Call Arjun Krishnan regarding Skyline Emerald 3BHK.",
      type: "followup",
      isRead: false,
      link: "/leads",
    },
  ]);

  console.log("Seed completed! Demo login: demo@genzbroker.in / Demo@1234");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

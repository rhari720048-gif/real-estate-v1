import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// 1. Brokers (Users / Tenants)
export const brokers = pgTable("brokers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  phone: text("phone").notNull().default(""),
  businessName: text("business_name").notNull().default("GEN-Z Realty"),
  language: text("language").notNull().default("en"), // 'en' | 'ta'
  enquiryIntakeEnabled: boolean("enquiry_intake_enabled").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Properties
export const properties = pgTable(
  "properties",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    propertyType: text("property_type").notNull(), // apartment | villa | plot | commercial | house
    transactionType: text("transaction_type").notNull(), // sale | rent
    price: numeric("price", { precision: 14, scale: 2 }).notNull(),
    location: text("location").notNull(),
    area: text("area").notNull().default(""), // e.g., "1450 sq.ft"
    bedrooms: integer("bedrooms"),
    description: text("description").notNull().default(""),
    photos: jsonb("photos").$type<string[]>().notNull().default([]),
    status: text("status").notNull().default("available"), // available | sold | rented
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("properties_broker_idx").on(table.brokerId),
    index("properties_status_idx").on(table.brokerId, table.status),
  ]
);

// 3. Customers
export const customers = pgTable(
  "customers",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    customerType: text("customer_type").notNull().default("buyer"), // buyer | seller | tenant
    budgetMin: numeric("budget_min", { precision: 14, scale: 2 }),
    budgetMax: numeric("budget_max", { precision: 14, scale: 2 }),
    preferredLocation: text("preferred_location").notNull().default(""),
    preferredPropertyType: text("preferred_property_type").notNull().default(""),
    requirementNotes: text("requirement_notes").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("customers_broker_idx").on(table.brokerId),
    index("customers_phone_idx").on(table.brokerId, table.phone),
  ]
);

// 4. Leads & Follow-ups
export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    propertyId: integer("property_id").references(() => properties.id, {
      onDelete: "set null",
    }),
    enquiryDate: text("enquiry_date").notNull(), // YYYY-MM-DD
    source: text("source").notNull().default("phone"), // phone | whatsapp | website | referral | other
    status: text("status").notNull().default("new"), // new | contacted | interested | visit_scheduled | closed | lost
    notes: text("notes").notNull().default(""),
    nextFollowupDate: text("next_followup_date"), // YYYY-MM-DD or null
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("leads_broker_idx").on(table.brokerId),
    index("leads_followup_idx").on(table.brokerId, table.nextFollowupDate),
  ]
);

// 5. Site Visits
export const siteVisits = pgTable(
  "site_visits",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    visitDate: text("visit_date").notNull(), // YYYY-MM-DD
    visitTime: text("visit_time").notNull(), // HH:mm
    status: text("status").notNull().default("scheduled"), // scheduled | completed | cancelled
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("visits_broker_idx").on(table.brokerId),
    index("visits_date_idx").on(table.brokerId, table.visitDate),
  ]
);

// 6. Deals & Commission
export const deals = pgTable(
  "deals",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    customerId: integer("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    propertyId: integer("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    dealDate: text("deal_date").notNull(), // YYYY-MM-DD
    dealValue: numeric("deal_value", { precision: 14, scale: 2 }).notNull(),
    commissionType: text("commission_type").notNull().default("percentage"), // percentage | fixed
    commissionRate: numeric("commission_rate", { precision: 10, scale: 2 }).notNull().default("2"),
    agreedCommission: numeric("agreed_commission", { precision: 14, scale: 2 }).notNull(),
    receivedAmount: numeric("received_amount", { precision: 14, scale: 2 }).notNull().default("0"),
    pendingAmount: numeric("pending_amount", { precision: 14, scale: 2 }).notNull(),
    paymentStatus: text("payment_status").notNull().default("pending"), // pending | partial | paid
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("deals_broker_idx").on(table.brokerId),
    index("deals_date_idx").on(table.brokerId, table.dealDate),
  ]
);

// 7. Notifications & Reminders
export const notifications = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id")
      .notNull()
      .references(() => brokers.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    message: text("message").notNull(),
    type: text("type").notNull().default("enquiry"), // enquiry | followup | visit | deal
    isRead: boolean("is_read").notNull().default(false),
    link: text("link").notNull().default("/leads"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("notifications_broker_idx").on(table.brokerId, table.isRead)]
);

// 8. Security Audit Logs
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: serial("id").primaryKey(),
    brokerId: integer("broker_id").references(() => brokers.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: integer("entity_id"),
    ipAddress: text("ip_address").notNull().default("unknown"),
    details: text("details").notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("audit_broker_idx").on(table.brokerId)]
);

// Relations
export const brokersRelations = relations(brokers, ({ many }) => ({
  properties: many(properties),
  customers: many(customers),
  leads: many(leads),
  siteVisits: many(siteVisits),
  deals: many(deals),
  notifications: many(notifications),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  broker: one(brokers, { fields: [properties.brokerId], references: [brokers.id] }),
  leads: many(leads),
  siteVisits: many(siteVisits),
  deals: many(deals),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  broker: one(brokers, { fields: [customers.brokerId], references: [brokers.id] }),
  leads: many(leads),
  siteVisits: many(siteVisits),
  deals: many(deals),
}));

export const leadsRelations = relations(leads, ({ one }) => ({
  broker: one(brokers, { fields: [leads.brokerId], references: [brokers.id] }),
  customer: one(customers, { fields: [leads.customerId], references: [customers.id] }),
  property: one(properties, { fields: [leads.propertyId], references: [properties.id] }),
}));

export const siteVisitsRelations = relations(siteVisits, ({ one }) => ({
  broker: one(brokers, { fields: [siteVisits.brokerId], references: [brokers.id] }),
  customer: one(customers, { fields: [siteVisits.customerId], references: [customers.id] }),
  property: one(properties, { fields: [siteVisits.propertyId], references: [properties.id] }),
}));

export const dealsRelations = relations(deals, ({ one }) => ({
  broker: one(brokers, { fields: [deals.brokerId], references: [brokers.id] }),
  customer: one(customers, { fields: [deals.customerId], references: [customers.id] }),
  property: one(properties, { fields: [deals.propertyId], references: [properties.id] }),
}));

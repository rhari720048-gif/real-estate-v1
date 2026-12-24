import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().email("Valid email required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  phone: z.string().trim().max(25).optional().default(""),
  businessName: z.string().trim().max(100).optional().default("GEN-Z Realty"),
  language: z.enum(["en", "ta"]).optional().default("en"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email required").toLowerCase(),
  password: z.string().min(1, "Password is required").max(100),
});

export const propertySchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  propertyType: z.enum(["apartment", "villa", "plot", "commercial", "house"]),
  transactionType: z.enum(["sale", "rent"]),
  price: z.coerce.number().positive("Price must be greater than 0"),
  location: z.string().trim().min(2, "Location is required").max(160),
  area: z.string().trim().max(60).optional().default(""),
  bedrooms: z.coerce.number().int().min(0).max(50).nullable().optional(),
  description: z.string().trim().max(2000).optional().default(""),
  photos: z.array(z.string().trim().url()).max(8).optional().default([]),
  status: z.enum(["available", "sold", "rented"]).optional().default("available"),
});

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required").max(100),
  phone: z.string().trim().min(6, "Phone number is required").max(25),
  customerType: z.enum(["buyer", "seller", "tenant"]),
  budgetMin: z.coerce.number().min(0).nullable().optional(),
  budgetMax: z.coerce.number().min(0).nullable().optional(),
  preferredLocation: z.string().trim().max(160).optional().default(""),
  preferredPropertyType: z.string().trim().max(40).optional().default(""),
  requirementNotes: z.string().trim().max(1500).optional().default(""),
});

export const leadSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  enquiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  source: z
    .enum(["phone", "whatsapp", "website", "referral", "other"])
    .default("phone"),
  status: z
    .enum([
      "new",
      "contacted",
      "interested",
      "visit_scheduled",
      "closed",
      "lost",
    ])
    .default("new"),
  notes: z.string().trim().max(1500).optional().default(""),
  nextFollowupDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
});

export const siteVisitSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  propertyId: z.coerce.number().int().positive(),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required"),
  visitTime: z.string().trim().min(3).max(20),
  status: z
    .enum(["scheduled", "completed", "cancelled"])
    .optional()
    .default("scheduled"),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const dealSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  propertyId: z.coerce.number().int().positive(),
  dealDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required"),
  dealValue: z.coerce.number().positive("Deal value must be positive"),
  commissionType: z.enum(["percentage", "fixed"]),
  commissionRate: z.coerce.number().min(0).default(2),
  agreedCommission: z.coerce.number().min(0),
  receivedAmount: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(25).default(""),
  businessName: z.string().trim().min(2).max(100),
  language: z.enum(["en", "ta"]),
  enquiryIntakeEnabled: z.boolean(),
});

export const publicEnquirySchema = z.object({
  name: z.string().trim().min(2, "Your name is required").max(100),
  phone: z.string().trim().min(6, "Valid phone number is required").max(25),
  customerType: z.enum(["buyer", "seller", "tenant"]).default("buyer"),
  propertyId: z.coerce.number().int().positive().nullable().optional(),
  budgetMax: z.coerce.number().min(0).nullable().optional(),
  preferredLocation: z.string().trim().max(160).optional().default(""),
  notes: z.string().trim().max(1000).optional().default(""),
});

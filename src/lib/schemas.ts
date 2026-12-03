import { z } from "zod";

export const vendorEnquirySchema = z.object({
  // Stage 1 — Business Details
  brandName: z.string().trim().min(2, "Brand name must be at least 2 characters").max(120),
  companyName: z.string().trim().min(2, "Legal company name is required").max(160),
  businessCategory: z.string().trim().min(2, "Select a business category").max(80),
  websiteOrSocial: z
    .string()
    .trim()
    .max(240)
    .optional()
    .or(z.literal("")),
  existingOutletsCount: z
    .string()
    .trim()
    .min(1, "Indicate existing outlet footprint")
    .max(40),

  // Stage 2 — Space Requirements
  preferredUnitId: z.enum(["V01", "V02", "V03", "V04", "V05"], {
    error: "Choose a commercial unit (V01–V05)",
  }),
  requiredAreaSqM: z.coerce
    .number({ error: "Enter valid floor area in m²" })
    .min(10, "Minimum concept area is 10 m²")
    .max(500, "Maximum concept area is 500 m²"),
  kitchenRequirements: z.string().trim().min(2, "Specify kitchen setup type").max(120),
  utilityRequirements: z.string().trim().min(2, "Specify power & exhaust needs").max(200),
  proposedOpeningDate: z.string().trim().min(4, "Provide target opening window").max(60),
  additionalNotes: z.string().trim().max(1000).optional().or(z.literal("")),
  proposalFilename: z.string().trim().max(180).optional().or(z.literal("")),

  // Stage 3 — Contact & Consent
  fullName: z.string().trim().min(2, "Contact person name is required").max(120),
  businessEmail: z.string().trim().email("Enter a valid business email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid contact phone number")
    .max(24),
  message: z.string().trim().min(10, "Share a brief concept summary (min 10 characters)").max(1500),
  privacyConsent: z.literal(true, {
    error: "You must acknowledge the privacy & illustrative showcase notice",
  }),
  // Honeypot anti-spam trap (must remain empty)
  companyFaxTrap: z.string().max(0).optional(),
});

export type VendorEnquiryInput = z.infer<typeof vendorEnquirySchema>;

export const generalEnquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.string().trim().email("Valid email address is required"),
  topic: z.enum(["Visitor Information", "Events & Cultural Deck", "Media & Architecture", "General"]),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1500),
  consent: z.literal(true, { error: "Please confirm the demonstration privacy notice" }),
  honeypot: z.string().max(0).optional(),
});

export type GeneralEnquiryInput = z.infer<typeof generalEnquirySchema>;

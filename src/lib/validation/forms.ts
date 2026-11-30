import { z } from "zod";
import { BUDGET_RANGES, CONTACT_METHODS, ROOM_TYPES } from "./options";

/**
 * Form schemas for the quotation request and the consultation form (React
 * Hook Form + Zod): instant, friendly messages before anything is sent.
 */

const name = z.string().trim().min(2, "Please enter your name").max(120, "That's a little long");
const email = z.string().trim().email("Please enter a valid email address").max(254);
const phone = z
  .string()
  .trim()
  .max(40, "That's a little long")
  .regex(/^[+()\d\s.-]*$/, "Use digits, spaces and + ( ) - only")
  .optional()
  .or(z.literal(""));

export const quoteSchema = z.object({
  name,
  email,
  phone,
  message: z.string().trim().max(2000, "Please keep it under 2,000 characters").optional().or(z.literal("")),
  consent: z.boolean().refine((value) => value, "Please confirm we may contact you about this quote"),
  // Honeypot: real people never see or fill this.
  website: z.string().max(0).optional().or(z.literal("")),
});
export type QuoteForm = z.infer<typeof quoteSchema>;

export { BUDGET_RANGES, CONTACT_METHODS, ROOM_TYPES } from "./options";

export const consultationSchema = z.object({
  name,
  email,
  phone,
  roomType: z.enum(ROOM_TYPES.map((r) => r.value) as [string, ...string[]], { message: "Choose a room" }),
  budgetRange: z.enum(BUDGET_RANGES.map((b) => b.value) as [string, ...string[]], { message: "Choose a budget range" }),
  preferredContact: z.enum(CONTACT_METHODS.map((c) => c.value) as [string, ...string[]]),
  description: z
    .string()
    .trim()
    .min(10, "Tell us a little more — at least a sentence")
    .max(2000, "Please keep it under 2,000 characters"),
  website: z.string().max(0).optional().or(z.literal("")),
});
export type ConsultationForm = z.infer<typeof consultationSchema>;


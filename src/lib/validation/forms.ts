import { z } from "zod";
import { BUDGET_RANGES, CONTACT_METHODS, RATINGS, ROOM_TYPES } from "./options";

/**
 * Form schemas for the quotation request, the consultation form and reviews (React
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


export const reviewSchema = z.object({
  rating: z.enum(RATINGS.map((r) => r.value) as [string, ...string[]], { message: "Choose a star rating" }),
  name,
  email,
  project: z.enum(ROOM_TYPES.map((r) => r.value) as [string, ...string[]], { message: "Choose the room we worked on" }),
  city: z.string().trim().max(80, "That's a little long").optional().or(z.literal("")),
  review: z
    .string()
    .trim()
    .min(20, "A sentence or two, please — at least 20 characters")
    .max(1500, "Please keep it under 1,500 characters"),
  consent: z.boolean().refine((value) => value, "Please confirm we may publish your review"),
  website: z.string().max(0).optional().or(z.literal("")),
});
export type ReviewForm = z.infer<typeof reviewSchema>;

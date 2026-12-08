import { z } from "zod";
import { services } from "../content/services";
import { eventStyles } from "../content/event-styles";
import { planSchema, proposalText } from "./plan";
import { officialEventTypes } from "../content/event-categories";
import { planningServices } from "../content/planning";

const text = (max: number) => z.string().trim().max(max, `Please use ${max} characters or fewer.`);
export const enquirySchema = z.object({
  name: text(100).min(2, "Please enter your name (at least 2 characters)."),
  phone: text(30).min(1, "Please enter a phone number.").refine(value => /^[+\d\s().-]+$/.test(value) && value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15, "Please enter a valid phone number, including your country code."),
  email: text(254).email("Please enter a valid email address."),
  eventType: z.string().refine(value => [...officialEventTypes.map(occasion => occasion.id), ...services.map(service => service.id), "other"].includes(value), "Please choose an event type."),
  requiredServices: z.array(z.string().refine(value => planningServices.some(service => service.id === value), "Choose an available service.")).max(11).default([]),
  concept: text(100).refine(value => !value || eventStyles.some(style => style.id === value), "Please choose an available event style or remove the selection.").default(""),
  eventPlan: planSchema.optional(),
  purpose: z.enum(["enquiry", "quotation", "consultation"]).default("enquiry"),
  dateFlexible: z.boolean(),
  preferredDate: text(10).refine(value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value), "Please choose a valid date."),
  venue: text(200),
  guestCount: text(8).refine(value => !value || (/^[1-9]\d*$/.test(value) && Number(value) <= 100000), "Enter a guest count between 1 and 100,000, or leave it blank."),
  budget: text(100),
  message: text(4000).min(10, "Tell us a little about your occasion (at least 10 characters)."),
  consent: z.boolean().refine(value => value, "Please agree to the use of your details to respond to this enquiry."),
  website: text(200),
  startedAt: z.number().int().positive(),
  submissionId: z.string().uuid("Please refresh the page and try again."),
}).refine(value => value.dateFlexible || !!value.preferredDate, { message: "Choose a preferred date or select Still deciding.", path: ["preferredDate"] });

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

export function fieldErrors(error: z.ZodError): EnquiryErrors {
  const fields: EnquiryErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof EnquiryInput;
    if (key && !fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function enquiryText(data: EnquiryInput) {
  const type = officialEventTypes.find(occasion => occasion.id === data.eventType)?.label || services.find(service => service.id === data.eventType)?.title || "Other occasion";
  const concept = eventStyles.find(style => style.id === data.concept);
  return ["New event enquiry — NYRA EVENT MANAGEMENT CENTER", "", `Name: ${data.name}`, `Phone: ${data.phone}`, `Email: ${data.email}`, `Event: ${type}`, `Event style: ${concept ? concept.title + " (Concept inspiration)" : "No style selected"}`, `Date: ${data.dateFlexible ? "Still deciding" : data.preferredDate}`, `City / venue: ${data.venue || "Still deciding"}`, `Guests: ${data.guestCount || "Not yet confirmed"}`, `Budget: ${data.budget || "Not provided"}`, `Required services: ${[...new Set(data.requiredServices)].map(id => planningServices.find(service => service.id === id)!.title).join(", ") || "To be discussed"}`, "", "Additional requirements:", data.message, "", `Request: ${data.purpose}`, ...(data.eventPlan ? ["", "ATTACHED EVENT PLAN", proposalText(data.eventPlan), ""] : []), "The sender agreed to use of these details to respond to this enquiry."].join("\n");
}

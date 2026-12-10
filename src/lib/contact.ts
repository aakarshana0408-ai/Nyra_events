import { site } from "../content/site";
import { proposalText, type EventPlan } from "./plan";

export const defaultWhatsAppMessage = "Hello Nyra! I am interested in your event management services and would like to discuss my upcoming event. Please share further details.";
export function whatsappUrl(plan?: EventPlan) {
  const hasPlan = plan && (Object.keys(plan.selections).length > 0 || plan.decorationDesign || plan.event.type || plan.event.date || plan.event.guests);
  const message = defaultWhatsAppMessage + (hasPlan ? `\n\nMy event plan:\n${proposalText(plan)}` : "");
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}
export const phoneUrl = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

"use client";
import { whatsappUrl } from "@/lib/contact";
import { usePlan } from "./planning/PlanProvider";

export function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8a8.5 8.5 0 1 1 16.2-4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><path d="M8.3 7.7c.3-.3.7-.3.9.1l.8 1.7c.1.3 0 .5-.4.9l-.4.4c.7 1.4 1.7 2.4 3.2 3.1l.6-.7c.2-.3.5-.4.8-.3l1.7.8c.4.2.4.6.2 1-.5.9-1.2 1.2-2.2 1-3.6-.7-6.1-3.2-6.8-6.7-.1-.6.4-1.1 1.6-1.3Z" fill="currentColor" /></svg>;
}
export function WhatsAppEnquiry({ floating = false, className = "button button-outline", children }: { floating?: boolean; className?: string; children?: React.ReactNode }) {
  const { plan, ready } = usePlan();
  return <a className={floating ? "floating-whatsapp" : className} href={whatsappUrl(ready ? plan : undefined)} target="_blank" rel="noopener noreferrer" aria-label={floating ? "Enquire on WhatsApp" : undefined} title={floating ? "Enquire with Nyra on WhatsApp" : undefined}>{floating ? <><WhatsAppIcon /><span>Enquire on WhatsApp</span></> : children || "WhatsApp enquiry"}</a>;
}

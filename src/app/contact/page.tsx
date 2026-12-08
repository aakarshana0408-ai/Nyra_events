import Image from "next/image";
import Link from "next/link";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Flower } from "@/components/Brand";
import { Map } from "@/components/Map";
import { WhatsAppEnquiry } from "@/components/WhatsAppEnquiry";
import { site } from "@/content/site";
import { emailConfigured } from "@/lib/email";
import { pageMetadata } from "@/lib/metadata";
import { phoneUrl } from "@/lib/contact";
import { eventStyles } from "@/content/event-styles";

export const dynamic = "force-dynamic";
export const metadata = pageMetadata("Contact Us", `Visit ${site.name} at ${site.contact.address}. Call ${site.contact.phones.join(" or ")} to discuss your wedding, milestone celebration, reunion or private party.`, "/contact");
export default async function Contact({ searchParams }: { searchParams: Promise<{ event?: string | string[]; concept?: string | string[]; plan?: string; purpose?: string }> }) {
  const params = await searchParams;
  const initialPlan = params.plan === "1";
  const purpose = params.purpose === "quotation" || params.purpose === "consultation" ? params.purpose : "enquiry";
  const initialEvent = typeof params.event === "string" ? params.event : "";
  const initialConcept = eventStyles.find(style => style.id === params.concept)?.id || "";
  return <>
    <section className="contact-intro container"><div><p className="eyebrow">A beautiful occasion begins with a conversation</p><h1>Tell us what<br /><em>you’re dreaming of.</em></h1><p>A few details. A little inspiration. Let’s bring your next celebration into focus.</p><a href="#event-enquiry" className="text-link">Make an event enquiry</a></div><div className="contact-editorial-image"><Image src="/images/lookbook/garden-celebration.jpg" alt="Refined flowers and table settings, shown as concept inspiration" fill priority sizes="(max-width:760px) 100vw, 45vw" /><span>Concept inspiration</span></div></section>
    <section className="contact-layout official-contact container" id="event-enquiry" aria-label="Contact Nyra and enquire about your event"><aside className="contact-aside"><Flower /><p className="eyebrow">Your event, thoughtfully considered</p><h2>Start with an idea.<br /><em>We’ll listen.</em></h2><div className="office-card"><p className="office-name">{site.name}</p><p className="eyebrow">Our office</p><address>{site.contact.address}</address><div className="office-call-links">{site.contact.phones.map(phone => <a key={phone} href={phoneUrl(phone)}><span>Call Nyra</span><strong>{phone}</strong></a>)}</div><div className="office-actions"><WhatsAppEnquiry className="button button-wine" /><a className="button button-outline" href={site.contact.directionsUrl} target="_blank" rel="noopener noreferrer">Get Directions</a></div></div><Map url={site.contact.mapEmbedUrl} /><div className="contact-note"><p className="eyebrow">Still shaping your celebration?</p><p>You can explore packages, save your ideas and bring a personal event plan into this conversation.</p><Link href="/curate-your-event" className="text-link">Plan Your Event</Link></div></aside><div className="contact-form-panel"><p className="eyebrow">An invitation to begin</p><h2>Your occasion.<br /><em>In your words.</em></h2><p className="contact-form-lead">Share what you know. Your date, venue and guest count can still be taking shape.</p><EnquiryForm key={`${initialEvent}:${initialConcept}:${initialPlan}:${purpose}`} configured={emailConfigured()} initialEvent={initialEvent} initialConcept={initialConcept} initialPlan={initialPlan} purpose={purpose} /></div></section>
  </>;
}

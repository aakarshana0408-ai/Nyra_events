import Link from "next/link";
import { navigation, site } from "@/content/site";
import { eventCategories } from "@/content/event-categories";
import { phoneUrl } from "@/lib/contact";
import { WhatsAppEnquiry } from "./WhatsAppEnquiry";
import { Brand, Flower } from "./Brand";

export function ContactLinks() {
  return <>{site.contact.phones.map(phone => <a key={phone} href={phoneUrl(phone)}>{phone}</a>)}<WhatsAppEnquiry className="footer-whatsapp" />{site.contact.email && <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>}{site.contact.instagram && <a href={site.contact.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}</>;
}
export function EnquiryCTA() {
  return <section className="enquiry-cta" aria-labelledby="enquiry-heading"><Flower className="cta-flower" /><p className="eyebrow">Every beautiful event starts with a conversation</p><h2 id="enquiry-heading">You have a reason to celebrate.<br /><em>Let’s make it yours.</em></h2><Link href="/curate-your-event" className="button button-ivory">Plan Your Event</Link><Link className="cta-contact" href="/contact">Contact Us</Link><p className="cta-note">An idea, a date, or just a feeling. Start wherever you are.</p></section>;
}
export function Footer() {
  return <footer className="site-footer"><div className="footer-main container">
    <div className="footer-brand"><Brand footer /><p className="footer-business-name">{site.name}</p><p className="footer-description"><em>{site.tagline}</em></p></div>
    <div className="footer-links"><p className="eyebrow">Explore</p>{navigation.filter(item => item.href !== "/").map(item => <Link href={item.href} key={item.href}>{item.label}</Link>)}<Link href="/design-your-event">Design Your Event</Link><Link href="/curate-your-event">Plan Your Event</Link><Link href="/my-event">My event dashboard</Link><Link href="/nyra-invites">Nyra Invites</Link></div>
    <div className="footer-links"><p className="eyebrow">Our occasions</p>{eventCategories.map(category => <Link href={`/events/${category.id}`} key={category.id}>{category.title}</Link>)}<Link href="/services#packages">All service packages</Link></div>
    <div className="footer-links footer-contact"><p className="eyebrow">Let’s begin a conversation</p><address>{site.contact.address}</address><ContactLinks /><a href={site.contact.directionsUrl} target="_blank" rel="noopener noreferrer">Get Directions</a><Link href="/contact">Contact Us</Link></div>
  </div><div className="footer-bottom container"><p>© {new Date().getFullYear()} {site.name}</p><Link href="/privacy">Privacy policy</Link><span>Thoughtfully planned. Beautifully brought to life.</span></div></footer>;
}

import { EventCategories } from "@/components/EventCategories";
import { ServiceDirectory } from "@/components/planning/ServiceDirectory";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/Editorial";
import { EnquiryCTA } from "@/components/Footer";
import { additionalServices, offeringsAreDraft, services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Our services", "Explore thoughtful planning, design and coordination for weddings, engagements, birthdays, anniversaries, baby showers, reunions and private parties.", "/services");

export default function Services() {
  return <><PageIntro eyebrow="The occasion is yours. The care is ours." title="Your vision." italic="Beautifully brought together." text="From a full celebration to a carefully considered detail, let’s find the right kind of support for your occasion." /><EventCategories /><ServiceDirectory /><nav className="service-jump container" aria-label="Service categories">{services.map(service => <a key={service.id} href={`#${service.id}`}>{service.shortTitle}</a>)}</nav><div className="container service-details">{offeringsAreDraft && <p className="draft-note">Our service collection is being finalised. The offerings below are a starting point; availability and inclusions are confirmed in your proposal.</p>}{services.map(service => <section id={service.id} key={service.id} className="service-detail"><div className="service-detail-image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 800px) 100vw, 45vw" /></div><div className="service-detail-copy"><p className="eyebrow">{service.eyebrow}</p><h2>{service.title}</h2><p>{service.description}</p><h3>What we can bring together</h3><ul className="scope-list">{service.includes.map(item => <li key={item}>{item}</li>)}</ul><Link href={`/contact?event=${service.id}`} className="button button-outline">Discuss your {service.id === "design" ? "design" : "event"} brief</Link></div></section>)}</div><section className="additional-section section-space"><div className="container"><div className="section-heading"><div><p className="eyebrow">The details behind the day</p><h2>Connected from<br /><em>start to finish.</em></h2></div><p>Depending on your brief, these services can be considered as part of your proposal.</p></div><div className="additional-grid">{additionalServices.map(service => <article key={service.title}><h3>{service.title}</h3><p>{service.text}</p></article>)}</div></div></section><EnquiryCTA /></>;
}

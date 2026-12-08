import Image from "next/image";
import Link from "next/link";
import { planningServices } from "@/content/planning";

export function ServiceDirectory({ occasion = "" }: { occasion?: string }) {
  return <section id="packages" className="planning-directory container section-space" aria-labelledby="planning-directory-heading"><div className="section-heading"><div><p className="eyebrow">A celebration, considered in every part</p><h2 id="planning-directory-heading">Choose the details.<br /><em>Connect the whole story.</em></h2></div><Link href="/curate-your-event" className="text-link">Curate Your Event</Link></div><div className="directory-grid">{planningServices.map(service => <Link key={service.id} href={`/services/${service.id}${occasion ? `?occasion=${occasion}` : ""}`} className="directory-card"><div className="directory-image"><Image src={service.image} alt={service.alt} fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw" /></div><h3>{service.title}</h3><span>Explore packages & possibilities</span></Link>)}</div><p className="sample-note">Concept imagery and demonstration packages. Every real occasion begins with an individual brief.</p></section>;
}

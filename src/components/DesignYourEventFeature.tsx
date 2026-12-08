import Image from "next/image";
import Link from "next/link";
import { lookbookFeature } from "@/content/event-styles";

export function DesignYourEventFeature() {
  return <section className="design-feature section-space" aria-labelledby="design-feature-title">
    <div className="container design-feature-grid">
      <figure className="design-feature-image"><Image src={lookbookFeature.image.src} alt={lookbookFeature.image.alt} fill sizes="(max-width: 760px) 100vw, 50vw" style={{ objectPosition: lookbookFeature.image.position }} /><figcaption>Concept inspiration</figcaption></figure>
      <div className="design-feature-copy"><p className="eyebrow">{lookbookFeature.eyebrow}</p><h2 id="design-feature-title">{lookbookFeature.title}</h2><p className="design-feature-italic">Find your kind of beautiful.</p><p>{lookbookFeature.description}</p><Link href="/design-your-event" className="button button-outline">Explore Event Styles</Link></div>
    </div>
  </section>;
}

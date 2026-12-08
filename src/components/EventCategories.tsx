import Image from "next/image";
import Link from "next/link";
import { eventCategories } from "@/content/event-categories";

export function EventCategories({ home = false }: { home?: boolean }) {
  return <section className={`${home ? "services-section" : "event-categories-section"} section-space`} aria-labelledby="event-categories-heading"><div className="container"><div className="section-heading"><div><p className="eyebrow">Occasions, thoughtfully brought to life</p><h2 id="event-categories-heading">Whatever the reason.<br /><em>Make it memorable.</em></h2></div><Link href="/curate-your-event" className="text-link">Plan Your Event</Link></div><div className="service-cards official-event-cards">{eventCategories.map(category => <article className="service-card" key={category.id}><Link className="service-image image-link" href={`/events/${category.id}`}><Image src={category.image} alt={category.alt} fill sizes="(max-width: 700px) 100vw, 33vw" /><span className="image-view">Explore this occasion</span></Link><h3><Link href={`/events/${category.id}`}>{category.shortTitle}</Link></h3><p>{category.description}</p><ul className="occasion-list">{category.occasions.map(occasion => <li key={occasion.id}>{occasion.label}</li>)}</ul><Link className="text-link" href={`/events/${category.id}`}>Explore packages for this occasion</Link></article>)}</div></div></section>;
}

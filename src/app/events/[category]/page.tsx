import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eventCategories } from "@/content/event-categories";
import { PageIntro } from "@/components/Editorial";
import { ServiceDirectory } from "@/components/planning/ServiceDirectory";
import { EnquiryCTA } from "@/components/Footer";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export function generateStaticParams() { return eventCategories.map(category => ({ category: category.id })); }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category: id } = await params;
  const category = eventCategories.find(category => category.id === id);
  return category ? pageMetadata(category.title, category.description, `/events/${category.id}`) : {};
}
export default async function EventCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: id } = await params;
  const category = eventCategories.find(category => category.id === id);
  if (!category) notFound();
  return <><PageIntro eyebrow={category.eyebrow} title={category.title} text={category.description} /><section className="occasion-feature container"><div className="occasion-feature-image"><Image src={category.image} alt={category.alt} fill priority sizes="(max-width: 760px) 100vw, 50vw" /><span>Concept inspiration</span></div><div><p className="eyebrow">Begin with your occasion</p><h2>A personal plan.<br /><em>A connected celebration.</em></h2><p>Choose an occasion to begin curating, then bring photography, catering, décor, your venue, entertainment and digital invitations into one saved plan.</p><div className="occasion-links">{category.occasions.map(occasion => <Link key={occasion.id} href={`/curate-your-event?occasion=${occasion.id}`}>{occasion.label}</Link>)}</div><Link className="button button-wine" href={`/curate-your-event?occasion=${category.occasions[0].id}`}>Plan Your Event</Link><Link className="text-link" href={`/contact?event=${category.occasions[0].id}`}>Discuss this occasion</Link></div></section><ServiceDirectory occasion={category.id} /><EnquiryCTA /></>;
}

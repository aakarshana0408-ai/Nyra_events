import { notFound } from "next/navigation";
import { PageIntro } from "@/components/Editorial";
import { PackageCollection } from "@/components/planning/PackageCollection";
import { BudgetSummary } from "@/components/planning/PlanSummary";
import { VenueDiscovery } from "@/components/planning/VenueDiscovery";
import { InvitationDemo } from "@/components/planning/InvitationDemo";
import { planningServices } from "@/content/planning";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { findEventCategory } from "@/content/event-categories";
import { CateringMenuFeature } from "@/components/CateringMenuFeature";
import { decorationCatalogue } from "@/content/decoration";
export const dynamicParams = false;
export function generateStaticParams() { return planningServices.map(service => ({ category: service.id })); }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) { const { category } = await params; const service = planningServices.find(service => service.id === category); return service ? pageMetadata(category === "stage-decoration" ? decorationCatalogue.title : service.title, category === "stage-decoration" ? decorationCatalogue.description : service.introduction, `/services/${service.id}`) : {}; }
export default async function ServicePage({ params, searchParams }: { params: Promise<{ category: string }>; searchParams: Promise<{ occasion?: string | string[] }> }) {
  const { category } = await params;
  const service = planningServices.find(service => service.id === category);
  if (!service) notFound();
  const query = await searchParams;
  const occasion = typeof query.occasion === "string" ? findEventCategory(query.occasion) : undefined;
  const decoration = category === "stage-decoration";
  return <>
    {decoration ? <>
      <div className="decoration-page-intro"><PageIntro eyebrow={decorationCatalogue.eyebrow} title={decorationCatalogue.title} text={decorationCatalogue.description} /></div>
      <div className="container decoration-intro-actions"><div className="action-row"><a href={decorationCatalogue.pdf} download={decorationCatalogue.filename} className="button button-wine">Download Decoration Catalogue</a><a href="#decoration-designs" className="button button-outline">Explore Designs</a><a href={decorationCatalogue.pdf} target="_blank" rel="noopener noreferrer" className="text-link">View PDF<span className="sr-only"> (opens in a new tab)</span></a></div></div>
    </> : <PageIntro eyebrow={category === "digital-invitations" ? "Nyra Invites · A beautiful first impression" : "The NYRA EVENT MANAGEMENT CENTER collections"} title={service.title} text={service.introduction} />}
    <div className="container service-platform">{category === "food-catering" && <CateringMenuFeature />}{occasion && <div className="occasion-context"><p>Curating for <strong>{occasion.title}</strong>. Your package will join the same saved event plan.</p><Link href={`/curate-your-event?occasion=${occasion.occasions[0].id}`} className="text-link">Choose your occasion</Link></div>}<PackageCollection service={service} occasion={occasion?.id} />{category === "venue-capacity" && <VenueDiscovery />}{category === "digital-invitations" && <InvitationDemo />}</div><div className="container service-budget-footer"><BudgetSummary /></div>
  </>;
}

import { PageIntro } from "@/components/Editorial";
import { EventPlanner } from "@/components/planning/EventPlanner";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Curate Your Event", "Build a personal event plan, customise packages, explore transparent budget estimates and save every thoughtful detail with NYRA EVENT MANAGEMENT CENTER.", "/curate-your-event");
export default async function CurateYourEventPage({ searchParams }: { searchParams: Promise<{ occasion?: string | string[] }> }) { const query = await searchParams; return <><PageIntro eyebrow="Your occasion, thoughtfully curated" title="Curate Your Event" italic="Every detail. Entirely yours." text="Explore, customise and connect the pieces of your celebration. A saved plan and an indicative budget, ready to grow with your ideas." /><EventPlanner initialOccasion={typeof query.occasion === "string" ? query.occasion : ""} /></>; }

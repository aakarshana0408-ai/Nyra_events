import { DesignYourEvent } from "@/components/DesignYourEvent";
import { PageIntro } from "@/components/Editorial";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Design Your Event",
  "Explore three curated event styles: a South Indian heritage wedding, a garden celebration and a modern corporate evening. Find your inspiration and enquire with your chosen style.",
  "/design-your-event",
);

export default function DesignYourEventPage() {
  return <>
    <PageIntro eyebrow="The NYRA EVENT MANAGEMENT CENTER lookbook" title="Design Your Event" italic="Begin with a feeling." text="Three considered styles. Countless ways to make them yours. Choose a concept to explore its colours, atmosphere and thoughtful details." />
    <DesignYourEvent />
  </>;
}

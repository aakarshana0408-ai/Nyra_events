import { PageIntro } from "@/components/Editorial";
import { EnquiryCTA } from "@/components/Footer";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Our work & concepts", "Explore wedding, corporate and private celebration design concepts through a photo-led gallery. Discover the possibilities for your event.", "/portfolio");

export default function Portfolio() {
  return <><PageIntro eyebrow="A world of possibilities" title="Every occasion, a story." italic="Here’s a little inspiration." text="Explore a few ways a celebration could come to life. These sample concepts are creative starting points, ready to become something personal." /><PortfolioGallery /><EnquiryCTA /></>;
}

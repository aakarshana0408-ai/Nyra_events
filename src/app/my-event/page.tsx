import { PageIntro } from "@/components/Editorial";
import { EventDashboard } from "@/components/planning/EventPlanner";
import { pageMetadata } from "@/lib/metadata";
export const metadata = { ...pageMetadata("My event plan", "Your saved event packages, mood board, estimated budget and personal planning proposal.", "/my-event"), robots: { index: false, follow: true } };
export default function MyEventPage() { return <><PageIntro eyebrow="Your ideas, beautifully connected" title="My event plan" italic="A little closer to your day." text="Review your selections, refine the details and keep your favourite inspiration together." /><EventDashboard /></>; }

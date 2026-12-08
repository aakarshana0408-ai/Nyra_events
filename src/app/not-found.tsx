import Link from "next/link";
import { Flower } from "@/components/Brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page could not be found. Explore the services, event concepts and enquiry form at NYRA EVENT MANAGEMENT CENTER.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <section className="not-found container"><Flower /><p className="eyebrow">404 · A little off the guest list</p><h1>This page has<br /><em>left the celebration.</em></h1><p>Let’s find your way back to something beautiful.</p><Link href="/" className="button button-wine">Back to home</Link><Link href="/contact" className="text-link">Plan Your Event</Link></section>;
}

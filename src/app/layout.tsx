import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PlanProvider } from "@/components/planning/PlanProvider";
import { PlanDock } from "@/components/planning/PlanDock";
import { WhatsAppEnquiry } from "@/components/WhatsAppEnquiry";
import { localBusinessJsonLd } from "@/lib/metadata";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/metadata";
import "./globals.css";
import "./lookbook.css";
import "./planning.css";
import "./business.css";
import "./catering-menu.css";
import "./decoration.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${site.name} | Beautifully designed. Thoughtfully managed.`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  icons: { icon: "/icon.svg", apple: "/apple-icon" },
  openGraph: { siteName: site.name, type: "website", locale: "en_IN", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><head><link rel="stylesheet" href="/fonts/fonts.css" /></head><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd()).replace(/</g, "\\u003c") }} /><PlanProvider><a href="#main-content" className="skip-link">Skip to content</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><PlanDock /><WhatsAppEnquiry floating /></PlanProvider></body></html>;
}

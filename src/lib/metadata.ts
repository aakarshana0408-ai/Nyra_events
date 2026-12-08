import type { Metadata } from "next";
import { site } from "@/content/site";

export function siteUrl() {
  const raw = process.env.SITE_URL || "http://localhost:3000";
  const url = new URL(raw);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("SITE_URL must use http or https");
  return url.origin;
}

export function localBusinessJsonLd() {
  return {
    "@context": "https://schema.org", "@type": "LocalBusiness", "@id": `${siteUrl()}/#business`,
    name: site.name, description: site.description, slogan: site.tagline, url: siteUrl(),
    image: `${siteUrl()}/opengraph-image`, telephone: site.contact.phone,
    address: { "@type": "PostalAddress", streetAddress: site.contact.streetAddress, addressLocality: site.contact.locality, addressCountry: "IN" },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.contact.address)}`,
    contactPoint: site.contact.phones.map(telephone => ({ "@type": "ContactPoint", telephone, contactType: "Event enquiries" })),
  };
}

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title: `${title} | ${site.name}`, description, url: path, siteName: site.name, type: "website", images: [{ url: "/opengraph-image", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description, images: ["/opengraph-image"] },
  };
}

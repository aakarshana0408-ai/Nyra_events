import { planningServices } from "@/content/planning";
import { eventCategories } from "@/content/event-categories";
import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { siteUrl } from "@/lib/metadata";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/services", "/design-your-event", "/curate-your-event", "/nyra-invites", ...eventCategories.map(category => `/events/${category.id}`), ...planningServices.map(service => `/services/${service.id}`), "/portfolio", "/about", "/faq", "/contact", "/privacy", ...projects.map(project => `/portfolio/${project.slug}`)].map(path => ({ url: `${siteUrl()}${path}`, changeFrequency: "monthly", priority: path === "" ? 1 : path.startsWith("/portfolio/") ? 0.6 : 0.8 }));
}

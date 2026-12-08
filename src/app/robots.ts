import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/metadata";
export default function robots(): MetadataRoute.Robots {
  const url = siteUrl();
  const local = new URL(url).hostname === "localhost" || new URL(url).hostname === "127.0.0.1";
  return { rules: { userAgent: "*", allow: local ? undefined : "/", disallow: local ? "/" : "/api/" }, sitemap: `${url}/sitemap.xml` };
}

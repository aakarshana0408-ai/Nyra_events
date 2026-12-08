"use client";
import { useState } from "react";
import { site } from "@/content/site";

export function Map({ url }: { url: string }) {
  const [visible, setVisible] = useState(false);
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  if (parsed.protocol !== "https:" || !["www.google.com", "google.com"].includes(parsed.hostname) || !(parsed.pathname.startsWith("/maps/embed") || (parsed.pathname === "/maps" && parsed.searchParams.get("output") === "embed"))) return null;
  return <div className="contact-map">{visible ? <iframe src={url} title={`${site.name} office address on Google Maps`} loading="lazy" referrerPolicy="no-referrer" allowFullScreen /> : <><p>Find our office in Nolambur.</p><span>The map loads from Google Maps when you choose to view it.</span><button type="button" className="button button-outline" onClick={() => setVisible(true)}>Load location map</button></>}</div>;
}

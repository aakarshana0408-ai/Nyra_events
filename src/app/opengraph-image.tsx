import { ImageResponse } from "next/og";
import { site } from "@/content/site";
export const alt = "NYRA EVENT MANAGEMENT CENTER — Beautifully designed. Thoughtfully managed.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ background: "#592330", color: "#f8f4ec", width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "72px 80px", justifyContent: "space-between", border: "16px solid #d2ba8b" }}><div style={{ display: "flex", fontSize: 27, letterSpacing: 3 }}>{site.name}</div><div style={{ display: "flex", flexDirection: "column", fontFamily: "serif", fontSize: 76, lineHeight: 1.12 }}><span>Beautifully designed.</span><span style={{ color: "#d8bd86" }}>Thoughtfully managed.</span></div><div style={{ display: "flex", fontSize: 22, letterSpacing: 2 }}>WEDDINGS · MILESTONES · REUNIONS & PRIVATE PARTIES</div></div>, size);
}

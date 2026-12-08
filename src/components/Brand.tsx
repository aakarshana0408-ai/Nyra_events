import Link from "next/link";
import { site } from "@/content/site";

export function Flower({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 60 60" fill="none" aria-hidden="true">
    {[0, 45, 90, 135, 180, 225, 270, 315].map(rotation => <ellipse key={rotation} cx="30" cy="18" rx="5.5" ry="12" stroke="currentColor" strokeWidth="1" transform={`rotate(${rotation} 30 30)`} />)}
    <circle cx="30" cy="30" r="4" stroke="currentColor" />
  </svg>;
}

export function Brand({ footer = false }: { footer?: boolean }) {
  return <Link href="/" className={`brand ${footer ? "brand-footer" : ""}`} aria-label={`${site.name} home`}>
    <Flower className="brand-flower" />
    <span className="brand-type"><span className="brand-name">Nyra</span><span className="brand-descriptor">Event Management Center</span></span>
  </Link>;
}

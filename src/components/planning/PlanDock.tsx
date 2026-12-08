"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { estimatePlan, money } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
export function PlanDock() {
  const { plan, ready } = usePlan();
  const pathname = usePathname();
  const estimate = estimatePlan(plan);
  if (!ready || !estimate.lines.length || !pathname.startsWith("/services/")) return null;
  return <div className="plan-dock" aria-label="Saved event estimate"><div><span>{estimate.lines.length} services in your plan</span><strong>{money(estimate.subtotal)}</strong><small>Indicative subtotal{estimate.unpriced ? " · Quotes pending" : ""}</small></div><Link href="/my-event" className="button button-wine">Review my plan</Link></div>;
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { planningServices, decorationThemes } from "@/content/planning";
import { estimatePlan, money, proposalText, recommendations, type Selection } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
import { InputField } from "./Controls";
import { WhatsAppEnquiry } from "../WhatsAppEnquiry";

export function BudgetSummary() {
  const { plan, ready, storageError } = usePlan();
  const estimate = estimatePlan(plan);
  return <aside className="sticky-plan" aria-label="Event budget summary"><p className="eyebrow">Your event, taking shape</p><h2>{money(estimate.subtotal)}</h2><p>{estimate.unpriced || estimate.warnings.length ? "Priced subtotal · Some costs still pending" : "Indicative selected-service estimate"}</p><dl><div><dt>Overall budget</dt><dd>{plan.event.budget ? money(plan.event.budget) : "Not set"}</dd></div><div><dt>{plan.event.budget > 0 && estimate.remaining < 0 ? "Over budget" : "Remaining allowance"}</dt><dd>{plan.event.budget ? money(Math.abs(estimate.remaining)) : "—"}</dd></div><div><dt>Selected services</dt><dd>{estimate.selectedServiceCount}</dd></div><div><dt>Guest count</dt><dd>{plan.event.guests || "Open"}</dd></div></dl><div className="budget-mini-lines">{estimate.lines.map(line => <div key={line.id}><span>{line.title}</span><strong>{line.cost === null ? "Quote" : money(line.cost)}</strong></div>)}</div>{estimate.remaining < 0 && plan.event.budget > 0 && <p className="plan-warning">Your selections exceed the budget. Explore the alternatives in your dashboard.</p>}{estimate.unpriced > 0 && <p className="plan-warning">{estimate.unpriced} unpriced selection(s) need a quote and are excluded from the subtotal.</p>}{plan.decorationDesign && <p className="decoration-saved-notice">Design #{plan.decorationDesign.number}: {plan.decorationDesign.name}<br />Personalised quote pending; catalogue design pricing is unconfirmed.</p>}<Link href="/my-event" className="button button-wine">View my event plan</Link><Link href="/curate-your-event" className="text-link">Continue curating</Link><p className="plan-help">{ready ? storageError || "Saved in this browser. No account required." : "Loading your saved plan…"}</p><p className="plan-help">Demonstration prices. Taxes, travel and unselected services are excluded.</p></aside>;
}

export function RecommendationPanel() {
  const { plan, update, select } = usePlan();
  const [notice, setNotice] = useState("");
  const estimate = estimatePlan(plan);
  const suggested = recommendations(plan);
  const cheaper = estimate.lines.filter(line => line.tier !== "Essential");
  return <section className="recommendation-panel"><p className="eyebrow">A thoughtful fit for your budget</p><h2>Consider the possibilities.</h2><p>These are rule-based suggestions using the demonstration price list. We try Essential packages without paid extras, respecting your guest count and current priced preferences. Nothing changes until you choose it.</p><InputField label="Overall event budget (INR)" type="number" max={1000000000} value={plan.event.budget || ""} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, budget: Math.max(0, Math.min(1000000000, Math.floor(Number(value) || 0))) } }))} />{plan.event.budget > 0 && <><dl className="budget-figures"><div><dt>Total budget</dt><dd>{money(plan.event.budget)}</dd></div><div><dt>Estimated expenditure</dt><dd>{money(estimate.subtotal)}</dd></div><div><dt>{estimate.remaining < 0 ? "Over budget" : "Remaining budget"}</dt><dd>{money(Math.abs(estimate.remaining))}</dd></div></dl>{Object.keys(suggested.proposed).length > 0 ? <div className="suggested-combination"><h3>A starting combination · {money(suggested.total)}</h3><ul>{Object.keys(suggested.proposed).map(id => <li key={id}>{planningServices.find(service => service.id === id)!.title} · Essential</li>)}</ul>{suggested.omitted.length > 0 && <p>Not covered by this combination: {suggested.omitted.join(", ")}. These need more budget, a guest count or a separate quotation.</p>}<button className="button button-outline" type="button" onClick={() => { update(previous => ({ ...previous, selections: suggested.proposed })); setNotice("The displayed combination replaced your selected packages. Saved inspirations and event details are preserved."); }}>Use this combination</button><p className="plan-help">Replaces selected packages with exactly the services shown. Additional services are removed; custom notes and preferences for those services are kept.</p></div> : <p className="plan-warning">No suggested package combination fits yet. Add a guest count, increase the budget or enquire about a tailored scope.</p>}
      {cheaper.length > 0 && <div><h3>Affordable alternatives</h3>{cheaper.map(line => <button type="button" className="recommendation-action" key={line.id} onClick={() => { select(line.id, { ...plan.selections[line.id], tier: "Essential", extras: [] }); setNotice(`${line.title} changed to Essential without paid extras.`); }}>Consider Essential for {line.title}</button>)}</div>}
      {suggested.upgrades.length > 0 && <div><h3>Upgrades within the remaining allowance</h3><p className="plan-help">Each upgrade is checked individually. Choosing one recalculates the others.</p>{suggested.upgrades.map(upgrade => <button type="button" className="recommendation-action" key={upgrade.id} onClick={() => select(upgrade.id, { ...plan.selections[upgrade.id], tier: upgrade.tier as Selection["tier"] })}>{upgrade.title} · {upgrade.tier} · +{money(upgrade.delta)}</button>)}</div>}
    </>}<p role="status" className="plan-feedback">{notice}</p></section>;
}

export function ProposalActions() {
  const { plan } = usePlan();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmShare, setConfirmShare] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  async function download() {
    setBusy(true); setStatus("");
    try { const { downloadProposal } = await import("@/lib/proposal-pdf"); await downloadProposal(plan); setStatus("Your indicative proposal has been downloaded."); }
    catch { setStatus("The PDF could not be created. Please try again; your saved plan is still here."); }
    finally { setBusy(false); }
  }
  function prepareShare() {
    const text = proposalText(plan);
    setShareUrl(`https://wa.me/?text=${encodeURIComponent(text)}`);
    setConfirmShare(true);
  }
  return <section className="proposal-actions"><p className="eyebrow">Your plan, beautifully brought together</p><h2>Take the next thoughtful step.</h2><p>Download or share the plan, then ask us to refine it into a personal quotation. No date or service is reserved here.</p><div className="action-row"><button className="button button-outline" type="button" disabled={busy} onClick={download}>{busy ? "Preparing your PDF…" : "Download proposal as PDF"}</button><button className="button button-outline" type="button" onClick={prepareShare}>Share through WhatsApp</button><WhatsAppEnquiry className="button button-wine">Enquire with Nyra on WhatsApp</WhatsAppEnquiry><Link className="button button-wine" href="/contact?plan=1&purpose=quotation">Request a personalized quotation</Link><Link className="button button-outline" href="/contact?plan=1&purpose=consultation">Book a consultation</Link><Link className="text-link" href="/curate-your-event">Continue editing</Link></div>{confirmShare && <div className="share-confirm"><p>WhatsApp will receive your event details, location, budget and selected services. Review your plan before continuing. You choose the recipient in WhatsApp.</p><a className="button button-wine" href={shareUrl} target="_blank" rel="noopener noreferrer">Continue to WhatsApp</a><button className="text-button" type="button" onClick={() => setConfirmShare(false)}>Cancel sharing</button></div>}<p role="status" className="plan-feedback">{status}</p></section>;
}

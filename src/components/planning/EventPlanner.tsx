"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { eventCategories, findOccasion, findEventCategory } from "@/content/event-categories";
import { decorationThemes, planningServices, planningSteps, stepCategory } from "@/content/planning";
import { eventStyles } from "@/content/event-styles";
import { estimatePlan, money } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
import { InputField, SelectField } from "./Controls";
import { PackageCollection } from "./PackageCollection";
import { VenueDiscovery } from "./VenueDiscovery";
import { BudgetSummary, ProposalActions, RecommendationPanel } from "./PlanSummary";
import { CateringMenuLink } from "@/components/CateringMenuLink";
import { DecorationDesignSelection } from "./DecorationDesignSelection";

export function EventPlanner({ initialOccasion = "" }: { initialOccasion?: string }) {
  const { plan, ready, update, remove } = usePlan();
  const [step, setStep] = useState(0);
  const appliedOccasion = useRef("");
  useEffect(() => {
    const occasion = findOccasion(initialOccasion);
    if (!ready || !occasion || appliedOccasion.current === initialOccasion) return;
    appliedOccasion.current = initialOccasion;
    update(previous => ({ ...previous, event: { ...previous.event, type: occasion.label } }));
  }, [ready, initialOccasion, update]);
  const service = planningServices.find(service => service.id === stepCategory[step]);
  const event = plan.event;
  const setEvent = (key: keyof typeof event, value: string | number) => update(previous => ({ ...previous, event: { ...previous.event, [key]: value } }));
  function advance(skip = false) {
    if (skip && service) remove(service.id, true);
    else update(previous => ({ ...previous, completedSteps: [...new Set([...previous.completedSteps, step])] }));
    setStep(Math.min(10, step + 1));
    requestAnimationFrame(() => document.getElementById("planner-step-title")?.focus());
  }
  if (!ready) return <p className="container plan-loading" role="status">Opening your saved event plan…</p>;
  return <div className="planner-shell container"><nav className="planner-steps" aria-label="Event planning steps">{planningSteps.map((label, index) => <button type="button" key={label} aria-current={step === index ? "step" : undefined} onClick={() => setStep(index)}><span>{index + 1}</span>{label}</button>)}</nav><div className="planning-columns"><div className="planner-content"><p className="eyebrow">Your plan · Step {step + 1} of 11</p><h2 id="planner-step-title" tabIndex={-1}>{planningSteps[step]}</h2><p className="plan-help">Start with what you know. You can leave details open and return whenever you like.</p>
    {step === 0 && <><div className="event-type-grid official-type-grid">{eventCategories.map(category => <button type="button" key={category.id} aria-pressed={findEventCategory(event.type)?.id === category.id} onClick={() => setEvent("type", category.occasions[0].label)}>{category.title}</button>)}</div>{findEventCategory(event.type) && <SelectField label="Specific occasion" value={findOccasion(event.type)?.id || ""} onChange={value => setEvent("type", findOccasion(value)?.label || "")} options={findEventCategory(event.type)!.occasions.map(occasion => ({ id: occasion.id, label: occasion.label }))} />}<details className="other-occasions"><summary>Other planning requests</summary><div className="event-type-grid">{["Wedding", "Engagement", "Birthday", "Corporate event", "Private celebration", "Another occasion"].map(type => <button type="button" key={type} aria-pressed={event.type === type} onClick={() => setEvent("type", type)}>{type}</button>)}</div></details></>}
    {step === 1 && <div className="customization-grid"><InputField label="Event date" type="date" value={event.date} onChange={value => setEvent("date", value)} hint="Leave blank if still deciding." /><InputField label="City or preferred location" value={event.location} onChange={value => setEvent("location", value)} hint="A city is enough to start." /></div>}
    {step === 2 && <InputField label="Estimated guest count" type="number" value={event.guests || ""} onChange={value => setEvent("guests", Math.min(100000, Math.max(0, Math.floor(Number(value) || 0))))} hint="A rough count helps estimate catering and return gifts. Leave open if unknown." />}
    {step === 3 && <RecommendationPanel />}
    {service && <>{step === 4 && <VenueDiscovery />}{service.id === "food-catering" && !plan.selections[service.id] && <div className="catering-menu-browse"><CateringMenuLink showBook>Browse Our Menu</CateringMenuLink></div>}<PackageCollection service={service} compact />{step === 9 && <div className="extra-categories"><h3>And the other thoughtful details.</h3><p>Choose these separately if you need them. Each saves into the same plan.</p>{planningServices.filter(service => ["bridal-makeup-styling", "lighting-sound", "guest-hospitality", "return-gifts", "complete-event-management"].includes(service.id)).map(service => <Link className="button button-outline" href={`/services/${service.id}`} key={service.id}>{service.title}</Link>)}</div>}</>}
    {step === 10 && <><PlanReview /><ProposalActions /></>}
    <div className="step-actions"><button className="button button-outline" type="button" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))}>Previous step</button>{step < 10 && <><button className="button button-wine" type="button" onClick={() => advance()}>Continue</button>{service && <button className="text-button" type="button" onClick={() => advance(true)}>Skip this category</button>}</>}{step === 10 && <Link className="button button-wine" href="/my-event">Open my event dashboard</Link>}</div>
    </div><BudgetSummary /></div></div>;
}

export function PlanReview() {
  const { plan, remove } = usePlan();
  const estimate = estimatePlan(plan);
  return <section className="plan-review">{plan.decorationDesign && <DecorationDesignSelection dashboard />}<dl className="event-details"><div><dt>Occasion</dt><dd>{plan.event.type || "Still deciding"}</dd></div><div><dt>Date</dt><dd>{plan.event.date || "Still deciding"}</dd></div><div><dt>Location</dt><dd>{plan.event.location || "Still deciding"}</dd></div><div><dt>Guests</dt><dd>{plan.event.guests || "Open"}</dd></div></dl>{!estimate.lines.length ? plan.decorationDesign ? <p className="decoration-saved-notice">Your reference design is saved. A personalised quotation is required; no catalogue price has been added to your subtotal.</p> : <div className="empty-plan"><h3>A little room for possibility.</h3><p>Your selected packages will appear here. Begin with one detail or curate the whole occasion.</p><Link href="/curate-your-event" className="button button-wine">Start curating</Link></div> : <><div className="review-lines">{estimate.lines.map(line => <article key={line.id}><div><p className="eyebrow">{line.tier} collection</p><h3>{line.title}</h3><p className="review-formula">{line.formula}</p>{Object.entries(plan.selections[line.id].choices).filter(([, value]) => value).map(([key, value]) => <p className="review-choice" key={key}><strong>{key.replaceAll("-", " ")}:</strong> {value}</p>)}{line.extras.length > 0 && <p>Additional: {line.extras.join(", ")}</p>}{plan.selections[line.id].notes && <p>Custom requirements: {plan.selections[line.id].notes}</p>}{line.warnings.map(warning => <p className="plan-warning" key={warning}>{warning}</p>)}<div className="review-actions"><Link className="text-link" href={`/services/${line.id}`}>Edit selection</Link><button type="button" className="text-button" onClick={() => remove(line.id)}>Remove<span className="sr-only"> {line.title}</span></button></div></div><strong className="review-cost">{line.cost === null ? "Custom quotation" : money(line.cost)}</strong></article>)}</div><div className="review-total"><span>{estimate.complete ? "Estimated selected-service total" : "Priced subtotal"}</span><strong>{money(estimate.subtotal)}</strong></div>{estimate.unpriced > 0 && <p className="plan-warning">Unpriced selections are excluded from the subtotal. A final total requires a quotation.</p>}</>}<p className="plan-help">Demonstration prices. Taxes, travel, vendor availability, written custom requests and unselected services need final confirmation.</p></section>;
}

export function EventDashboard() {
  const { plan, ready, storageError, update, reset, saveInspiration } = usePlan();
  const [confirmReset, setConfirmReset] = useState(false);
  const pending = planningServices.filter(service => !plan.selections[service.id] && !(service.id === "stage-decoration" && plan.decorationDesign) && !plan.skipped.includes(service.id));
  const considered = planningServices.length - pending.length;
  const inspirations = plan.inspirations.flatMap(id => {
    const theme = decorationThemes.find(theme => theme.id === id);
    const style = eventStyles.find(style => style.id === id);
    return theme ? [{ id, title: theme.title, image: theme.image, href: "/services/stage-decoration" }] : style ? [{ id, title: style.title, image: style.image.src, href: "/design-your-event" }] : [];
  });
  if (!ready) return <p className="container plan-loading" role="status">Opening your saved event dashboard…</p>;
  return <div className="container planning-columns dashboard-columns"><div><section className="dashboard-progress"><p className="eyebrow">Your personal planning space</p><h2>A celebration in the making.</h2><p>{storageError || "Your draft is saved on this browser. You can return to it, change your mind and make it your own."}</p><label htmlFor="planning-progress">{considered} of {planningServices.length} service categories considered</label><progress id="planning-progress" max={planningServices.length} value={considered} /><p className="plan-help">Progress includes selected or intentionally skipped categories. Skipping a category does not add a cost.</p><div className="customization-grid"><InputField label="Event type" value={plan.event.type} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, type: value } }))} /><InputField label="Event date" type="date" value={plan.event.date} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, date: value } }))} /><InputField label="Event location" value={plan.event.location} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, location: value } }))} /><InputField label="Guest count" type="number" value={plan.event.guests || ""} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, guests: Math.max(0, Math.min(100000, Math.floor(Number(value) || 0))) } }))} /></div></section><PlanReview /><section className="pending-selections"><h2>Still to consider.</h2><p>Choose what you need. Leave the rest out.</p><div>{pending.map(service => <article key={service.id}><Link href={`/services/${service.id}`}>{service.title}</Link><button className="text-button" type="button" onClick={() => update(previous => ({ ...previous, skipped: [...new Set([...previous.skipped, service.id])] }))}>Not needed<span className="sr-only">: {service.title}</span></button></article>)}</div>{plan.skipped.length > 0 && <details><summary>Skipped categories ({plan.skipped.length})</summary>{plan.skipped.map(id => <div key={id}><span>{planningServices.find(service => service.id === id)?.title}</span><button className="text-button" type="button" onClick={() => update(previous => ({ ...previous, skipped: previous.skipped.filter(value => value !== id) }))}>Reconsider</button></div>)}</details>}</section><section className="mood-board"><p className="eyebrow">Your collected inspiration</p><h2>A mood board, made by you.</h2>{inspirations.length ? <div className="mood-grid">{inspirations.map(item => <article key={item.id}><Link href={item.href}><div><Image src={item.image} alt={`${item.title} concept inspiration`} fill sizes="(max-width: 760px) 50vw, 25vw" /></div><h3>{item.title}</h3></Link><p>Concept inspiration</p><button className="text-button" type="button" onClick={() => saveInspiration(item.id)}>Remove inspiration<span className="sr-only">: {item.title}</span></button></article>)}</div> : <p>Save a decoration direction or a lookbook style to collect your favourites here.</p>}<Link className="text-link" href="/services/stage-decoration">Explore decoration inspiration</Link></section><RecommendationPanel /><ProposalActions /><div className="reset-plan">{confirmReset ? <><p>Clear this browser’s event plan, including all selections and saved inspiration?</p><button className="button button-outline" type="button" onClick={() => { reset(); setConfirmReset(false); }}>Clear my event plan</button><button className="text-button" type="button" onClick={() => setConfirmReset(false)}>Keep my plan</button></> : <button className="text-button" type="button" onClick={() => setConfirmReset(true)}>Start a fresh plan</button>}</div></div><BudgetSummary /></div>;
}

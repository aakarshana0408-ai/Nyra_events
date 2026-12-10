"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { services } from "@/content/services";
import { eventCategories, findOccasion, officialEventTypes } from "@/content/event-categories";
import { planningServices } from "@/content/planning";
import { site } from "@/content/site";
import { phoneUrl } from "@/lib/contact";
import { eventStyles } from "@/content/event-styles";
import { enquirySchema, fieldErrors, type EnquiryErrors } from "@/lib/enquiry-schema";
import { usePlan } from "./planning/PlanProvider";
import { estimatePlan, money } from "@/lib/plan";

export function EnquiryForm({ configured, initialEvent, initialConcept = "", initialPlan = false, purpose = "enquiry" }: { configured: boolean; initialEvent: string; initialConcept?: string; initialPlan?: boolean; purpose?: "enquiry" | "quotation" | "consultation" }) {
  const { plan, ready } = usePlan();
  const [includePlan, setIncludePlan] = useState(initialPlan);
  const estimate = estimatePlan(plan);
  const plannedEvent = findOccasion(plan.event.type)?.id || (plan.event.type.toLowerCase().includes("wedding") ? "weddings" : plan.event.type.toLowerCase().includes("corporate") ? "corporate" : plan.event.type.toLowerCase().includes("engagement") ? "pre-wedding" : "private");
  const eventDefault = initialEvent || (initialPlan && plan.event.type ? plannedEvent : "");
  const [selectedConceptId, setSelectedConceptId] = useState(initialConcept);
  const selectedConcept = eventStyles.find(style => style.id === selectedConceptId);
  const [flexible, setFlexible] = useState(true);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [submissionId, setSubmissionId] = useState("");
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const lastAttempt = useRef<{ fingerprint: string; id: string } | null>(null);
  useEffect(() => { setStartedAt(Date.now()); setSubmissionId(crypto.randomUUID()); }, []);
  useEffect(() => { if (initialPlan && ready && plan.event.date) setFlexible(false); }, [initialPlan, ready, plan.event.date]);
  useEffect(() => { if (status) statusRef.current?.focus(); }, [status]);

  function describedBy(name: keyof EnquiryErrors, hint?: string) { return [errors[name] && `${name}-error`, hint].filter(Boolean).join(" ") || undefined; }
  function error(name: keyof EnquiryErrors) { return errors[name] ? <p className="field-error" id={`${name}-error`}>{errors[name]}</p> : null; }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const input = {
      name: values.get("name"), phone: values.get("phone"), email: values.get("email"), eventType: values.get("eventType"), concept: values.get("concept") || "", eventPlan: includePlan ? plan : undefined, purpose, dateFlexible: flexible,
      preferredDate: flexible ? "" : values.get("preferredDate") || "", venue: values.get("venue"), guestCount: values.get("guestCount"), budget: values.get("budget"), requiredServices: values.getAll("requiredServices"), message: values.get("message"), consent: values.get("consent") === "on", website: values.get("website") || "", startedAt, submissionId,
    };
    const fingerprint = JSON.stringify({ ...input, submissionId: "" });
    if (lastAttempt.current && lastAttempt.current.fingerprint !== fingerprint) input.submissionId = crypto.randomUUID();
    else if (lastAttempt.current) input.submissionId = lastAttempt.current.id;
    const parsed = enquirySchema.safeParse(input);
    if (!parsed.success) {
      const nextErrors = fieldErrors(parsed.error);
      setErrors(nextErrors); setStatus(null);
      const first = Object.keys(nextErrors)[0];
      requestAnimationFrame(() => (form.elements.namedItem(first) as HTMLElement | null)?.focus());
      return;
    }
    setErrors({}); setStatus(null); setPending(true);
    lastAttempt.current = { fingerprint, id: parsed.data.submissionId };
    try {
      const response = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data), signal: AbortSignal.timeout(20000) });
      const result = await response.json() as { success?: boolean; message?: string; error?: string; fields?: EnquiryErrors };
      if (!response.ok || !result.success) { setErrors(result.fields || {}); setStatus({ success: false, message: result.error || "Your enquiry could not be sent. Please try again." }); }
      else setStatus({ success: true, message: result.message || "Your enquiry has been submitted." });
    } catch { setStatus({ success: false, message: "We could not confirm delivery. Please check your connection and try again. Your details are still here." }); }
    finally { setPending(false); }
  }

  if (initialPlan && !ready) return <p className="enquiry-form" role="status">Loading your saved event plan…</p>;
  return <div className="enquiry-form">
    {purpose !== "enquiry" && <p className="form-purpose">{purpose === "consultation" ? "Consultation request" : "Personal quotation request"} · NYRA EVENT MANAGEMENT CENTER</p>}
    {ready && (initialPlan || estimate.selectedServiceCount > 0) && <div className="enquiry-plan"><label className="checkbox-label"><input type="checkbox" checked={includePlan} onChange={event => setIncludePlan(event.target.checked)} /><span>Include my saved event plan with this enquiry</span></label>{includePlan && <><p>{plan.event.type || "Occasion open"} · {plan.event.date || "Date open"} · {plan.event.guests || "Guest count open"} guests</p>{estimate.lines.map(line => <p key={line.id}>{line.title} · {line.tier} · {line.cost === null ? "Custom quote" : money(line.cost)}</p>)}{plan.decorationDesign && <p>Decoration design #{plan.decorationDesign.number}: {plan.decorationDesign.name} · Personalised quote required</p>}<p><strong>Indicative subtotal: {money(estimate.subtotal)}</strong></p><p className="plan-help">Includes custom requirements and saved inspiration. Any bespoke or pending costs are excluded from the subtotal.</p><Link href="/my-event" className="text-link">Review or edit my plan</Link></>}{errors.eventPlan && <p className="field-error">Please review the saved plan before sending.</p>}</div>}
    {!configured && <div className="form-preview"><strong>Email enquiries are not available yet.</strong><p>The form cannot send until email delivery is connected. Please call <a href={phoneUrl(site.contact.phone)}>{site.contact.phone}</a> or use the WhatsApp enquiry button to reach us.</p></div>}
    {status && <div ref={statusRef} className={`form-status ${status.success ? "success" : ""}`} role={status.success ? "status" : "alert"} tabIndex={-1}>{status.success && <h2>Thank you for the first hello.</h2>}<p>{status.message}</p>{status.success && <p>Submitting an enquiry does not confirm a booking or reserve a date.</p>}</div>}
    {!status?.success && <form ref={formRef} noValidate onSubmit={submit} aria-label="Event enquiry" aria-busy={pending}>
      <p className="required-note">Fields marked * are required. The rest can take shape together.</p>
      <div className="honeypot" aria-hidden="true"><label htmlFor="website">Leave this field empty</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <div className="form-grid">
        <div className="field full concept-field">
          <label htmlFor="concept">Event style <span>(optional)</span></label>
          <select id="concept" name="concept" value={selectedConceptId} onChange={event => setSelectedConceptId(event.target.value)} aria-invalid={!!errors.concept} aria-describedby={describedBy("concept", "concept-hint")}>
            <option value="">No style selected</option>
            {eventStyles.map(style => <option key={style.id} value={style.id}>{style.title}</option>)}
          </select>
          <p id="concept-hint" className="field-hint">A starting point for your design. Choose another style or leave this open.</p>
          {selectedConcept && <div className="selected-concept-preview">
            <Image src={selectedConcept.image.src} alt="" width={76} height={76} style={{ objectPosition: selectedConcept.image.position }} />
            <div><p>{selectedConcept.title}</p><span>Concept inspiration</span><button type="button" onClick={() => { setSelectedConceptId(""); requestAnimationFrame(() => document.getElementById("concept")?.focus()); }}>Remove style</button></div>
          </div>}
          {error("concept")}
        </div>
        <div className="field"><label htmlFor="name">Full name <span>*</span></label><input id="name" name="name" autoComplete="name" placeholder="Your full name" maxLength={100} required aria-invalid={!!errors.name} aria-describedby={describedBy("name")} />{error("name")}</div>
        <div className="field"><label htmlFor="phone">Mobile number <span>*</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="Include country code" maxLength={30} required aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} />{error("phone")}</div>
        <div className="field"><label htmlFor="email">Email address <span>*</span></label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required aria-invalid={!!errors.email} aria-describedby={describedBy("email")} />{error("email")}</div>
        <div className="field"><label htmlFor="eventType">Event type <span>*</span></label><select id="eventType" name="eventType" defaultValue={[...services, ...officialEventTypes].some(item => item.id === eventDefault) ? eventDefault : ""} required aria-invalid={!!errors.eventType} aria-describedby={describedBy("eventType")}><option value="" disabled>Select event type</option>{eventCategories.map(category => <optgroup label={category.title} key={category.id}>{category.occasions.map(occasion => <option value={occasion.id} key={occasion.id}>{occasion.label}</option>)}</optgroup>)}<optgroup label="Other planning requests">{services.map(service => <option value={service.id} key={service.id}>{service.title}</option>)}</optgroup><option value="other">Another lovely occasion</option></select>{error("eventType")}</div>
        <div className="field full"><label htmlFor="preferredDate">Preferred event date</label><div className="date-options" role="group" aria-label="Date preference"><label><input name="datePreference" type="radio" checked={flexible} onChange={() => setFlexible(true)} />Still deciding</label><label><input name="datePreference" type="radio" checked={!flexible} onChange={() => setFlexible(false)} />I have a date</label></div><input type="date" id="preferredDate" name="preferredDate" defaultValue={initialPlan ? plan.event.date : ""} disabled={flexible} required={!flexible} aria-invalid={!!errors.preferredDate} aria-describedby={describedBy("preferredDate", "date-hint")} /><p id="date-hint" className="field-hint">An approximate idea is enough to begin. Availability will be confirmed separately.</p>{error("preferredDate")}</div>
        <div className="field"><label htmlFor="venue">Event location</label><input id="venue" name="venue" defaultValue={initialPlan ? plan.event.location : ""} placeholder="Or leave it open for now" maxLength={200} aria-invalid={!!errors.venue} aria-describedby={describedBy("venue")} />{error("venue")}</div>
        <div className="field"><label htmlFor="guestCount">Expected guest count</label><input id="guestCount" name="guestCount" defaultValue={initialPlan && plan.event.guests ? plan.event.guests : ""} type="number" inputMode="numeric" min={1} max={100000} step={1} placeholder="A rough number is fine" aria-invalid={!!errors.guestCount} aria-describedby={describedBy("guestCount")} />{error("guestCount")}</div>
        <div className="field full"><label htmlFor="budget">Estimated budget <span className="budget-note">(optional)</span></label><input id="budget" name="budget" defaultValue={initialPlan && plan.event.budget ? money(plan.event.budget) : ""} placeholder="Your comfortable range, including currency" maxLength={100} aria-invalid={!!errors.budget} aria-describedby={describedBy("budget")} />{error("budget")}</div>
        <fieldset className="field full required-services" aria-describedby={describedBy("requiredServices", "required-services-hint")}><legend>Required services <span>(optional)</span></legend><p id="required-services-hint" className="field-hint">Choose the details you would like us to bring together.</p><div>{planningServices.map(service => <label className="checkbox-label" key={service.id}><input type="checkbox" name="requiredServices" value={service.id} defaultChecked={initialPlan && (!!plan.selections[service.id] || (service.id === "stage-decoration" && !!plan.decorationDesign))} /><span>{service.title}</span></label>)}</div>{error("requiredServices")}</fieldset>
        <div className="field full"><label htmlFor="message">Additional requirements <span>*</span></label><textarea id="message" name="message" placeholder="The feeling, the people, the details you have in mind. We’re listening." rows={5} maxLength={4000} required aria-invalid={!!errors.message} aria-describedby={describedBy("message")} />{error("message")}</div>
        <div className="field full"><label className="checkbox-label" htmlFor="consent"><input id="consent" name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby={describedBy("consent")} /><span>I agree that NYRA EVENT MANAGEMENT CENTER may use these details to respond to my enquiry, as described in the <Link href="/privacy">privacy policy</Link>. *</span></label>{error("consent")}</div>
      </div>
      <div className="form-footer"><button type="submit" className="button button-wine" disabled={pending || !startedAt}><span className={pending ? "loading-label" : ""}>{pending ? "Sending your enquiry…" : "Send enquiry"}</span></button><p>A conversation comes first. An enquiry does not confirm a booking.</p></div>
    </form>}
  </div>;
}

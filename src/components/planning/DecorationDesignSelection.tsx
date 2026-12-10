"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { decorationCategoryTitle, decorationPreferenceFields, findDecorationDesign } from "@/content/decoration";
import { usePlan } from "./PlanProvider";
import { InputField, SelectField } from "./Controls";

export function DecorationDesignSelection({ dashboard = false }: { dashboard?: boolean }) {
  const { plan, ready, update } = usePlan();
  const requirementsId = useId();
  const selection = plan.decorationDesign;
  const design = selection && findDecorationDesign(selection.id);
  function preference(key: typeof decorationPreferenceFields[number]["key"], value: string) {
    update(previous => previous.decorationDesign ? { ...previous, decorationDesign: { ...previous.decorationDesign, preferences: { ...previous.decorationDesign.preferences, [key]: value } } } : previous);
  }
  return <section id={dashboard ? "saved-decoration-design" : "decoration-customization"} className="decoration-customization" tabIndex={-1} aria-labelledby={dashboard ? "saved-design-title" : "decoration-customization-title"}>
    <p className="eyebrow">{dashboard ? "Your chosen reference design" : "A setting shaped around you"}</p>
    <h2 id={dashboard ? "saved-design-title" : "decoration-customization-title"}>{dashboard ? "Your decoration design." : "Make It Uniquely Yours"}</h2>
    {selection && design ? <>
      <div className="selected-decoration-design">
        <Image {...design.image} unoptimized alt={`Design #${design.number}: ${design.name} — reference design`} />
        <div><p className="eyebrow">Design #{design.number} · Reference design</p><h3>{design.name}</h3><p>{decorationCategoryTitle(design.category)}</p><p className="decoration-quote">Request a Personalized Quote</p><p className="plan-help">Catalogue designs have no published prices. A pricing package does not confirm the cost or scope of this design.</p><div className="action-row"><Link className="text-link" href="/services/stage-decoration#decoration-designs">Change design</Link><button type="button" className="text-button" onClick={() => update(previous => ({ ...previous, decorationDesign: null }))}>Remove selected design</button></div></div>
      </div>
      <p>Tell us what you would like to tailor. Your preferences save with this reference design and will be included in your proposal and enquiry.</p>
      <div className="customization-grid decoration-preferences">{decorationPreferenceFields.map(field => field.key === "flowerMaterial" ? <SelectField key={field.key} label={field.label} value={selection.preferences[field.key]} onChange={value => preference(field.key, value)} options={[{ id: "", label: "To be discussed" }, { id: "Fresh flowers", label: "Fresh flowers" }, { id: "Premium artificial flowers", label: "Premium artificial flowers" }, { id: "Fresh and premium artificial flowers", label: "Fresh and premium artificial flowers" }]} /> : <InputField key={field.key} label={field.label} value={selection.preferences[field.key]} onChange={value => preference(field.key, value)} hint={field.key === "stageDimensions" ? "Your preferred measurements, or leave open for a venue assessment." : field.key === "venueScale" ? "Describe your venue or the scale you have in mind." : undefined} />)}</div>
      <div className="field"><label htmlFor={requirementsId}>Additional decoration requirements</label><textarea id={requirementsId} maxLength={1500} rows={4} value={selection.requirements} onChange={event => { const value = event.target.value; update(previous => previous.decorationDesign ? { ...previous, decorationDesign: { ...previous.decorationDesign, requirements: value } } : previous); }} placeholder="Share the details that would make this setting your own." /></div>
      <Link href="/contact?plan=1&purpose=quotation" className="button button-wine">Request a Personalized Quote</Link>
    </> : <><p>Each reference design can be tailored to your occasion. Select a design to save your preferences and additional requirements.</p><ul className="decoration-customization-options">{decorationPreferenceFields.map(field => <li key={field.key}>{field.label}</li>)}</ul>{ready && <a className="text-link" href={dashboard ? "/services/stage-decoration#decoration-designs" : "#decoration-designs"}>Choose your reference design</a>}</>}
  </section>;
}

"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cateringChoices, decorationThemes, estimateNotice, estimateRules, tierNames, type PlanningService, type PlanningPackage, type Tier } from "@/content/planning";
import { money, newSelection, serviceEstimate, type Selection } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
import { CheckChoice, InputField, SelectField } from "./Controls";
import { findEventCategory, findOccasion } from "@/content/event-categories";

function packageScope(serviceId: string, pkg: PlanningPackage, selection: Selection, guests: number): [string, string][] {
  if (pkg.tier === "Bespoke") return [["Scope", "Tailored coverage, quantities and finishes, confirmed in your quotation."]];
  switch (serviceId) {
    case "photography-videography": {
      const crew = pkg.comparison!;
      return [["Coverage", crew.Coverage], ["Crew", `${crew.Photographers} photographer${crew.Photographers === "1" ? "" : "s"}, ${crew.Videographers} videographer${crew.Videographers === "1" ? "" : "s"}`]];
    }
    case "food-catering": return [["Menu options", "Vegetarian, non-vegetarian, mixed or Jain; customise below."], ["Guest count", guests ? `${guests.toLocaleString("en-IN")} guests in your plan` : "Set your guest count below. Each meal is estimated per guest."]];
    case "stage-decoration": return [["Stage choices", "12 \u00d7 8, 20 \u00d7 12 or 30 \u00d7 16 ft; dimensions affect the estimate."], ["Materials", "Seasonal, mixed or premium florals; choose your finishes below."]];
    case "bridal-makeup-styling": return [["Included looks", String(tierNames.indexOf(pkg.tier) + 1)], ["Styling", "Additional looks and family styling can be selected below."]];
    case "entertainment-music": return [["Coverage", "Two-hour starting allowance; customise performance duration."]];
    case "return-gifts": {
      const quantity = Number(selection.choices.quantity || guests);
      return [["Quantity", quantity ? `${quantity.toLocaleString("en-IN")} gifts in your plan` : "Set a gift quantity or use your event guest count."]];
    }
    case "venue-capacity": return [["Capacity", "Guest and dining requirements are tailored to your brief."], ["Rental", "Venue rental is separate from coordination fees."]];
    case "guest-hospitality": return [["Accommodation", "Rooms and nights are estimated separately from coordination."]];
    default: return [["Scope", "Per event, with the agreed requirements and additions."]];
  }
}

export function PackageCollection({ service, compact = false, occasion = "" }: { service: PlanningService; compact?: boolean; occasion?: string }) {
  const { plan, ready, select, update } = usePlan();
  const saved = plan.selections[service.id];
  const selection = saved || newSelection();
  const [notice, setNotice] = useState("");
  const editor = useRef<HTMLDivElement>(null);
  const theme = decorationThemes.find(theme => theme.id === selection.choices.theme) || decorationThemes[0];
  function choose(tier: Tier) {
    const category = findEventCategory(occasion);
    const specificOccasion = findOccasion(occasion);
    update(previous => ({ ...previous, event: { ...previous.event, type: specificOccasion?.label || (category ? findEventCategory(previous.event.type)?.id === category.id ? previous.event.type : category.occasions[0].label : previous.event.type) }, selections: { ...previous.selections, [service.id]: { ...selection, tier } }, skipped: previous.skipped.filter(id => id !== service.id) }));
    setNotice(`${tier} added to your event plan. Customise it below.`);
    requestAnimationFrame(() => editor.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  return <section className={`package-collection ${compact ? "compact-packages" : ""}`} aria-label={`${service.title} packages`}>
    <p className="estimate-notice">{estimateNotice}</p>
    {service.id === "stage-decoration" && <DecorationCatalogue selection={selection} onTheme={id => select(service.id, { ...selection, choices: { ...selection.choices, theme: id } })} />}
    <div className="package-grid">{service.packages.map(pkg => {
      const preview = serviceEstimate(service, { ...selection, tier: pkg.tier }, plan);
      const multiplier = service.id === "stage-decoration" ? theme.factor : 1;
      const scope = packageScope(service.id, pkg, selection, plan.event.guests);
      return <article className={`package-brochure ${saved?.tier === pkg.tier ? "package-selected" : ""}`} key={pkg.tier}>
        <div className="package-body"><header className="package-heading"><p className="eyebrow">{pkg.tier === "Bespoke" ? "An individual expression" : "The " + pkg.tier.toLowerCase() + " collection"}</p><h3>{pkg.tier}</h3><p>{pkg.description}</p></header><div className={`package-price ${pkg.price === null ? "package-price-bespoke" : ""}`}><span className="package-amount">{pkg.price === null ? "Custom quotation" : money(Math.round(pkg.price * multiplier))}</span><span className="package-unit">{pkg.price === null ? "Defined around your brief" : `Illustrative starting price / ${service.unit}`}</span></div>
          <div className="package-inclusions"><h4>Included in this direction</h4><ul>{pkg.includes.map(item => <li key={item}>{item}</li>)}</ul></div>
          <dl className="package-scope">{scope.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <details><summary>Make it your own</summary><ul>{service.customizations.map(item => <li key={item}>{item}</li>)}</ul></details>
          <details><summary>Additional services</summary><ul>{service.options.map(option => <li key={option.id}>{option.label} {pkg.optionIds.includes(option.id) ? "· included" : `· ${money(option.price)}${option.perUnit ? ` / ${service.unit}` : ""}`}</li>)}</ul></details>
          <p className="package-preview-cost">{pkg.price === null ? "Your requirements, individually considered. Final scope and pricing follow a personal consultation." : <>With current preferences: <strong>{preview.warnings.length ? "Details needed" : money(preview.cost || 0)}</strong>{preview.warnings.length > 0 && <span>{preview.warnings[0]}</span>}</>}</p>
          <button type="button" aria-label={`${saved?.tier === pkg.tier ? "Selected · Edit Package" : "Select Package"}: ${pkg.tier} for ${service.title}`} className={`button ${saved?.tier === pkg.tier ? "button-outline" : "button-wine"}`} disabled={!ready} onClick={() => choose(pkg.tier)}>{saved?.tier === pkg.tier ? "Selected · Edit Package" : "Select Package"}</button>
        </div>
      </article>;
    })}</div>
    <p className="plan-feedback" role="status">{notice}</p>
    <div ref={editor} className="package-editor" tabIndex={-1}>{saved ? <CustomizationControls service={service} selection={saved} onChange={selection => select(service.id, selection)} /> : <p className="plan-help">Choose a package to personalise its details and add it to your saved event plan.</p>}</div>
    {!compact && <PackageComparison service={service} />}
  </section>;
}

export function PackageComparison({ service }: { service: PlanningService }) {
  const keys = service.packages[0].comparison ? Object.keys(service.packages[0].comparison) : ["Starting price", "Scope", "Customisation"];
  return <div className="package-comparison"><h2>Consider the details.</h2><div className="table-scroll" tabIndex={0} role="region" aria-label={`${service.title} package comparison`}><table><caption>Demonstration package comparison</caption><thead><tr><th scope="col">Included</th>{tierNames.map(tier => <th scope="col" key={tier}>{tier}</th>)}</tr></thead><tbody>{keys.map(key => <tr key={key}><th scope="row">{key}</th>{service.packages.map(pkg => <td key={pkg.tier}>{pkg.comparison?.[key] || (key === "Starting price" ? pkg.price === null ? "Custom quotation" : `${money(pkg.price)} / ${service.unit}` : key === "Scope" ? pkg.includes.join("; ") : service.customizations.join("; "))}</td>)}</tr>)}</tbody></table></div></div>;
}

export function CustomizationControls({ service, selection, onChange }: { service: PlanningService; selection: Selection; onChange: (selection: Selection) => void }) {
  const { plan, update } = usePlan();
  const pkg = service.packages.find(pkg => pkg.tier === selection.tier)!;
  const c = selection.choices;
  const set = (key: string, value: string) => onChange({ ...selection, choices: { ...c, [key]: value } });
  const estimate = serviceEstimate(service, selection, plan);
  const sf = (label: string, key: string, options: { id: string; label: string }[], fallback = options[0].id) => <SelectField label={label} value={c[key] ?? fallback} options={options} onChange={value => set(key, value)} />;
  return <>
    <div className="editor-heading"><div><p className="eyebrow">Your {selection.tier} selection</p><h2>Make room for your details.</h2></div><p className="editor-estimate">{estimate.cost === null ? "Custom quotation" : money(estimate.cost)}<span>Indicative service estimate</span></p></div>
    <div className="customization-grid">
      {(service.unit === "plate" || service.unit === "gift") && <InputField label="Estimated guest count" type="number" value={plan.event.guests || ""} onChange={value => update(previous => ({ ...previous, event: { ...previous.event, guests: Math.min(100000, Math.max(0, Math.floor(Number(value) || 0))) } }))} hint="Shared across your event plan." />}
      {service.id === "food-catering" && <>
        {sf("Dietary preference", "diet", cateringChoices.diet, "vegetarian")}{sf("Cuisine", "cuisine", cateringChoices.cuisine, "south-indian")}{sf("Serving style", "serving", cateringChoices.serving, "buffet")}
        <fieldset className="plan-fieldset"><legend>Meal services</legend>{["breakfast", "lunch", "dinner"].map(meal => <CheckChoice key={meal} checked={(c.meals ?? "lunch").split(",").includes(meal)} onChange={() => { const meals = (c.meals ?? "lunch").split(",").filter(Boolean); set("meals", meals.includes(meal) ? meals.filter(value => value !== meal).join(",") : [...meals, meal].join(",")); }}>{meal[0].toUpperCase() + meal.slice(1)}</CheckChoice>)}</fieldset>
        <p className="plan-help">Each meal uses the displayed per-plate allowance. Dietary, cuisine and serving-style multipliers apply to the package rate; extras are added per plate. Custom dish requests are quoted separately.</p>
      </>}
      {service.id === "stage-decoration" && <>
        {sf("Decoration theme", "theme", decorationThemes.map(theme => ({ id: theme.id, label: theme.title })), "traditional")}
        {sf("Stage dimensions", "stage", [{ id: "compact", label: "Compact · 12 × 8 ft" }, { id: "classic", label: "Classic · 20 × 12 ft (+25%)" }, { id: "grand", label: "Grand · 30 × 16 ft (+60%)" }], "compact")}
        {sf("Flower types", "flowers", [{ id: "seasonal", label: "Seasonal flowers" }, { id: "mixed", label: `Mixed florals (?${estimateRules.flowerFactors.mixed})` }, { id: "premium", label: `Premium florals (?${estimateRules.flowerFactors.premium})` }], "seasonal")}
        <InputField label="Mandap design" value={c.mandap || ""} onChange={value => set("mandap", value)} />
        <InputField label="Seating arrangements" value={c.seating || ""} onChange={value => set("seating", value)} />
        <InputField label="Colour palette" value={c.palette || ""} onChange={value => set("palette", value)} />
      </>}
      {service.id === "photography-videography" && <><InputField label="Preferred coverage and crew" value={c.coverage || ""} onChange={value => set("coverage", value)} hint="Base crew and hours are shown in the comparison. Changes need a quote." /><InputField label="Deliverables and album preferences" value={c.deliverables || ""} onChange={value => set("deliverables", value)} /></>}
      {service.id === "bridal-makeup-styling" && <><InputField label="Number of looks" type="number" min={1} max={10} value={c.looks || (selection.tier === "Luxury" ? 3 : selection.tier === "Signature" ? 2 : 1)} onChange={value => set("looks", value)} hint="Each look above the package allowance adds ₹5,000 in this demo." /><InputField label="Hair and styling direction" value={c.direction || ""} onChange={value => set("direction", value)} /></>}
      {service.id === "entertainment-music" && <><InputField label="Performance duration (hours)" type="number" min={1} max={12} value={c.hours ?? "2"} onChange={value => set("hours", value)} hint="Package and extras are scaled from a two-hour allowance." /><InputField label="Event type and atmosphere" value={c.event || plan.event.type} onChange={value => set("event", value)} /><InputField label="Entertainment budget (INR)" type="number" max={100000000} value={c.budget || ""} onChange={value => set("budget", value)} />{Number(c.budget) > 0 && estimate.cost !== null && estimate.cost > Number(c.budget) && <p className="plan-warning">This selection exceeds your entertainment budget. Consider fewer extras or a lower tier.</p>}</>}
      {service.id === "digital-invitations" && <>{sf("Invitation occasion", "occasion", ["Wedding", "Engagement", "Birthday", "Save-the-date"].map(value => ({ id: value, label: value })))}<InputField label="Words, colour and music direction" value={c.direction || ""} onChange={value => set("direction", value)} /></>}
      {service.id === "guest-hospitality" && <><InputField label="Number of rooms" type="number" max={1000} value={c.rooms || ""} onChange={value => set("rooms", value)} /><InputField label="Number of nights" type="number" min={1} max={30} value={c.nights ?? "1"} onChange={value => set("nights", value)} hint="Demonstration accommodation allowance: ₹3,000 per room per night." /><InputField label="Guest arrival and access requirements" value={c.arrivals || ""} onChange={value => set("arrivals", value)} /></>}
      {service.id === "return-gifts" && <><InputField label="Gift quantity" type="number" value={c.quantity ?? plan.event.guests} onChange={value => set("quantity", value)} /><InputField label="Keepsake and packaging direction" value={c.direction || ""} onChange={value => set("direction", value)} /></>}
      {service.id === "lighting-sound" && <InputField label="Venue, stage and technical requirements" value={c.technical || ""} onChange={value => set("technical", value)} />}
      {service.id === "venue-capacity" && <>
        <InputField label="Preferred venue location" value={c.location || plan.event.location} onChange={value => set("location", value)} />
        <InputField label="Venue rental budget (INR)" type="number" max={1000000000} value={c.budget || ""} onChange={value => set("budget", value)} />
        {sf("Preferred venue setting", "setting", [{ id: "either", label: "Indoor or outdoor" }, { id: "indoor", label: "Indoor" }, { id: "outdoor", label: "Outdoor" }])}
        <InputField label="Required dining capacity" type="number" value={c.dining || ""} onChange={value => set("dining", value)} />
        <fieldset className="plan-fieldset"><legend>Venue requirements to discuss</legend>{["Air conditioning", "Parking", "Accommodation", "Accessibility"].map(value => <CheckChoice key={value} checked={(c.facilities || "").split(",").includes(value)} onChange={() => { const list = (c.facilities || "").split(",").filter(Boolean); set("facilities", list.includes(value) ? list.filter(item => item !== value).join(",") : [...list, value].join(",")); }}>{value}</CheckChoice>)}</fieldset>
      </>}
      {service.id === "complete-event-management" && <InputField label="Occasions, partners and planning scope" value={c.scope || ""} onChange={value => set("scope", value)} hint="Management is a coordination fee. Other selected services remain separate costs." />}
    </div>
    <fieldset className="plan-fieldset extras-fieldset"><legend>Services and additions</legend><div className="extras-grid">{service.options.map(option => {
      const included = pkg.optionIds.includes(option.id);
      return <CheckChoice key={option.id} checked={included || selection.extras.includes(option.id)} disabled={included} onChange={() => onChange({ ...selection, extras: selection.extras.includes(option.id) ? selection.extras.filter(id => id !== option.id) : [...selection.extras, option.id] })}>{option.label}<small>{included ? "Included in this package" : selection.tier === "Bespoke" ? "Discuss in your quotation" : `+ ${money(option.price)}${option.perUnit ? ` / ${service.unit}` : ""}`}</small></CheckChoice>;
    })}</div></fieldset>
    <div className="field"><label htmlFor={`notes-${service.id}`}>Custom requirements for {service.title}</label><textarea id={`notes-${service.id}`} value={selection.notes} maxLength={1500} onChange={event => onChange({ ...selection, notes: event.target.value })} placeholder="Tell us what you would change or add. Custom scope is quoted separately." /></div>
    <p className="calculation-note">{estimate.formula}</p>{estimate.warnings.map(warning => <p className="plan-warning" key={warning}>{warning}</p>)}<p className="plan-help">Selections save automatically to your event plan. Written requests do not change this estimate until Nyra confirms a tailored quote.</p>
  </>;
}

export function DecorationCatalogue({ selection, onTheme }: { selection: Selection; onTheme: (id: string) => void }) {
  const { plan, saveInspiration, ready } = usePlan();
  const theme = decorationThemes.find(theme => theme.id === selection.choices.theme) || decorationThemes[0];
  return <section className="decoration-catalogue"><div className="section-heading"><div><p className="eyebrow">A mood to make your own</p><h2>Choose your setting.</h2></div><p>Concept inspiration. Each direction has its own tier estimates below.</p></div><div className="theme-grid">{decorationThemes.map(item => <article key={item.id} className={theme.id === item.id ? "theme-selected" : ""}><button type="button" onClick={() => onTheme(item.id)} aria-pressed={theme.id === item.id} aria-label={item.title} className="theme-button"><span className="theme-image"><Image src={item.image} alt={`${item.title} concept inspiration`} fill sizes="(max-width: 600px) 50vw, 25vw" /></span><span>{item.title}</span></button><button aria-label={`${plan.inspirations.includes(item.id) ? "Saved to mood board" : "Save inspiration"}: ${item.title}`} className="save-inspiration" type="button" disabled={!ready} aria-pressed={plan.inspirations.includes(item.id)} onClick={() => saveInspiration(item.id)}>{plan.inspirations.includes(item.id) ? "Saved to mood board" : "Save inspiration"}<span className="sr-only">: {item.title}</span></button></article>)}</div><div className="theme-current"><div><p className="eyebrow">{theme.title} · Concept inspiration</p><h3>{theme.note}</h3><p>Theme estimate factor: ×{theme.factor}. Package images and starting prices update with your theme.</p></div><div className="theme-gallery">{theme.gallery.map((src, i) => <div key={src}><Image src={src} alt={`${theme.title} reference ${i + 1}`} fill sizes="(max-width: 760px) 50vw, 25vw" /></div>)}</div></div></section>;
}

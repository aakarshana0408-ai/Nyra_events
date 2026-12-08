"use client";
import Image from "next/image";
import { useState } from "react";
import { sampleVenues, venueTypes } from "@/content/planning";
import { money, newSelection } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
import { CheckChoice, InputField, SelectField } from "./Controls";

export function VenueDiscovery() {
  const { plan, select, ready } = usePlan();
  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [capacity, setCapacity] = useState("");
  const [budget, setBudget] = useState("");
  const [setting, setSetting] = useState("");
  const [dining, setDining] = useState("");
  const [facilities, setFacilities] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const bands: Record<string, (capacity: number) => boolean> = { small: n => n < 100, intimate: n => n >= 100 && n < 250, medium: n => n >= 250 && n < 500, large: n => n >= 500 && n <= 1000, grand: n => n > 1000 };
  const venues = sampleVenues.filter(venue => (!location || venue.location.toLowerCase().includes(location.toLowerCase())) && (!type || venue.type === type) && (!budget || venue.rental <= Number(budget)) && (!dining || venue.dining >= Number(dining)) && (!capacity || bands[capacity](venue.capacity)) && (!setting || venue.outdoor === (setting === "outdoor")) && facilities.every(facility => venue[facility as "ac" | "parking" | "rooms" | "accessible"]));
  function choose(id: string) {
    const existing = plan.selections["venue-capacity"] || newSelection();
    select("venue-capacity", { ...existing, choices: { ...existing.choices, venue: id } });
    setNotice("Sample venue direction added. Rental and availability need confirmation; coordination fees are shown separately.");
  }
  return <section className="venue-discovery"><div className="section-heading"><div><p className="eyebrow">Imagine the place</p><h2>A setting for your people.</h2></div><p>Sample listings only. No venue names, partnerships or availability are represented.</p></div><div className="venue-filters">
    <InputField label="Filter by location" value={location} onChange={setLocation} />
    <SelectField label="Venue category" value={type} onChange={setType} options={[{ id: "", label: "All venue types" }, ...venueTypes.map(value => ({ id: value, label: value }))]} />
    <SelectField label="Guest capacity" value={capacity} onChange={setCapacity} options={[{ id: "", label: "Any capacity" }, { id: "small", label: "Below 100 guests" }, { id: "intimate", label: "100–250 guests" }, { id: "medium", label: "250–500 guests" }, { id: "large", label: "500–1,000 guests" }, { id: "grand", label: "Above 1,000 guests" }]} />
    <InputField label="Maximum rental budget (INR)" type="number" value={budget} onChange={setBudget} max={100000000} />
    <SelectField label="Indoor or outdoor" value={setting} onChange={setSetting} options={[{ id: "", label: "Either setting" }, { id: "indoor", label: "Indoor" }, { id: "outdoor", label: "Outdoor" }]} />
    <InputField label="Minimum dining capacity" type="number" value={dining} onChange={setDining} />
    <fieldset className="plan-fieldset"><legend>Facilities required</legend>{[{ id: "ac", label: "Air conditioning" }, { id: "parking", label: "Parking availability" }, { id: "rooms", label: "Accommodation" }, { id: "accessible", label: "Accessibility" }].map(item => <CheckChoice key={item.id} checked={facilities.includes(item.id)} onChange={() => setFacilities(previous => previous.includes(item.id) ? previous.filter(id => id !== item.id) : [...previous, item.id])}>{item.label}</CheckChoice>)}</fieldset>
    <button className="text-button" type="button" onClick={() => { setLocation(""); setType(""); setCapacity(""); setBudget(""); setSetting(""); setDining(""); setFacilities([]); }}>Clear venue filters</button>
  </div><p role="status" className="plan-feedback">{notice || `${venues.length} sample venue directions match your filters.`}</p><div className="venue-grid">{venues.map(venue => <article key={venue.id} className="venue-card"><div className="venue-image"><Image src={venue.image} alt={`${venue.type} concept reference, not the actual sample venue`} fill sizes="(max-width: 760px) 100vw, 50vw" /><span>Sample listing · Concept imagery</span></div><div><p className="eyebrow">{venue.location} · {venue.type}</p><h3>{venue.title}</h3><p>{venue.capacity.toLocaleString("en-IN")} guest capacity · {venue.dining} dining capacity<br />{venue.outdoor ? "Outdoor" : "Indoor"} · {venue.ac ? "Air conditioned" : "No AC"}<br />{[venue.parking && "Parking", venue.rooms && "Accommodation", venue.accessible && "Accessible direction"].filter(Boolean).join(" · ")}</p><p className="venue-price">{money(venue.rental)} <span>illustrative rental / event</span></p><button type="button" className="button button-outline" disabled={!ready} onClick={() => choose(venue.id)}>{plan.selections["venue-capacity"]?.choices.venue === venue.id ? "Selected venue direction" : "Select for enquiry"}<span className="sr-only">: {venue.title}</span></button>{plan.event.guests > venue.capacity && <p className="plan-warning">Below your current guest count.</p>}</div></article>)}</div>{!venues.length && <p className="empty-plan">No samples match. Change or clear your filters; you can still share your venue requirements in an enquiry.</p>}</section>;
}

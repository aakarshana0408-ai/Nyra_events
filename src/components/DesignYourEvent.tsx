"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { eventStyles, styleEnquiryHref } from "@/content/event-styles";
import { usePlan } from "./planning/PlanProvider";

export function DesignYourEvent() {
  const { plan, ready, saveInspiration } = usePlan();
  const [selectedId, setSelectedId] = useState(eventStyles[0].id);
  const selected = eventStyles.find(style => style.id === selectedId) || eventStyles[0];

  return <div className="lookbook container">
    <div className="style-chooser" role="group" aria-label="Choose an event style">
      {eventStyles.map(style => <button
        type="button"
        className="style-choice"
        key={style.id}
        aria-label={style.title}
        aria-pressed={selected.id === style.id}
        aria-controls="selected-event-style"
        onClick={() => setSelectedId(style.id)}
      >
        <span className="style-choice-image"><Image src={style.image.src} alt="" fill sizes="(max-width: 700px) 112px, 33vw" style={{ objectPosition: style.image.position }} /></span>
        <span className="style-choice-copy"><span className="style-choice-title">{style.title}</span><span className="style-choice-state">{selected.id === style.id ? "Selected style" : "Explore this style"}</span></span>
      </button>)}
    </div>
    <p className="style-selection-status" role="status" aria-live="polite" aria-atomic="true">Exploring: {selected.title}</p>

    <section id="selected-event-style" aria-labelledby="selected-style-title">
      <div className="style-editorial" key={selected.id}>
        <figure className="style-hero">
          <Image src={selected.image.src} alt={selected.image.alt} fill priority sizes="(max-width: 760px) 100vw, 90vw" style={{ objectPosition: selected.image.position }} />
          <figcaption>Concept inspiration</figcaption>
        </figure>
        <div className="style-description-row">
          <div className="style-description">
            <p className="eyebrow">{selected.mood}</p>
            <h2 id="selected-style-title">{selected.title}</h2>
            <p>{selected.description}</p>
          </div>
          <div className="style-palette">
            <h3>The colour story</h3>
            <ul aria-label={`${selected.title} colour palette`}>
              {selected.palette.map(colour => <li key={colour.name}><span className="palette-swatch" style={{ backgroundColor: colour.hex }} aria-hidden="true" /><span>{colour.name}</span><span className="palette-hex">{colour.hex}</span></li>)}
            </ul>
          </div>
        </div>
        <div className="style-details" aria-label="Styling notes">
          {selected.details.map(detail => <article key={detail.title}><h3>{detail.title}</h3><p>{detail.text}</p></article>)}
        </div>
        <div className="style-enquiry">
          <div><p className="eyebrow">Love this direction?</p><h3>Let’s make it <em>yours.</em></h3><p>Start with this style. Shape every detail around your occasion.</p></div>
          <Link href={styleEnquiryHref(selected)} className="button button-wine">Enquire About This Style</Link>
          <button className="text-button" type="button" disabled={!ready} aria-pressed={plan.inspirations.includes(selected.id)} onClick={() => saveInspiration(selected.id)}>{plan.inspirations.includes(selected.id) ? "Saved to mood board" : "Save to mood board"}</button>
        </div>
        <p className="style-reference-note">Concept inspiration, not a completed client project. Your design and inclusions will be tailored to your brief.<br /><a href={selected.image.source} target="_blank" rel="noopener noreferrer">Reference photography: {selected.image.credit}</a></p>
      </div>
    </section>
  </div>;
}

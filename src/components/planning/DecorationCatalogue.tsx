"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { decorationCatalogue, decorationCategories, decorationCategoryTitle, decorationDesigns, decorationStyleGuide, type DecorationDesign } from "@/content/decoration";
import { newDecorationDesignSelection } from "@/lib/plan";
import { usePlan } from "./PlanProvider";
import { DecorationDesignSelection } from "./DecorationDesignSelection";

export function DecorationCatalogueLinks() {
  return <div className="action-row decoration-pdf-links"><a className="button button-wine" href={decorationCatalogue.pdf} download={decorationCatalogue.filename}>Download Decoration Catalogue</a><a className="text-link" href={decorationCatalogue.pdf} target="_blank" rel="noopener noreferrer">View PDF<span className="sr-only"> (opens in a new tab)</span></a></div>;
}

function DesignDetails({ design }: { design: DecorationDesign }) {
  return <dl className="decoration-design-details"><div><dt>Style</dt><dd>{design.style}</dd></div><div><dt>Key Elements</dt><dd>{design.keyElements}</dd></div><div><dt>Best For</dt><dd>{design.bestFor}</dd></div></dl>;
}

function DesignLightbox({ design, selected, onClose, onSelect }: { design: DecorationDesign; selected: boolean; onClose: () => void; onSelect: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = previousOverflow; previousFocus?.focus({ preventScroll: true }); };
  }, []);
  return <dialog ref={dialog} className="decoration-lightbox" aria-labelledby="decoration-lightbox-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="decoration-lightbox-inner"><div className="decoration-lightbox-toolbar"><p>Design #{design.number} · Reference design</p><div><button className="text-button" type="button" onClick={() => setZoomed(value => !value)} aria-pressed={zoomed}>{zoomed ? "Zoom out" : "Zoom in"}</button><button className="text-button" type="button" onClick={onClose} autoFocus aria-label="Close design preview">Close <span aria-hidden="true">×</span></button></div></div>
      <div className={`decoration-lightbox-image ${zoomed ? "is-zoomed" : ""}`} tabIndex={0} role="region" aria-label={zoomed ? "Zoomed design image; scroll to explore" : "Design image"}><Image {...design.image} unoptimized alt={`Design #${design.number}: ${design.name} — reference design`} style={zoomed ? { width: design.image.width * 2 } : undefined} /></div>
      <div className="decoration-lightbox-details"><p className="eyebrow">{decorationCategoryTitle(design.category)}</p><h2 id="decoration-lightbox-title">{design.name}</h2><DesignDetails design={design} /><p className="decoration-quote">Request a Personalized Quote</p><button type="button" className="button button-wine" aria-pressed={selected} onClick={onSelect}>{selected ? "Selected · Customize This Design" : "Select This Design"}</button></div>
    </div>
  </dialog>;
}

export function DecorationCatalogue() {
  const { plan, ready, update } = usePlan();
  const [filter, setFilter] = useState("all");
  const [preview, setPreview] = useState<DecorationDesign | null>(null);
  const [notice, setNotice] = useState("");
  function selectDesign(design: DecorationDesign) {
    update(previous => ({ ...previous, decorationDesign: newDecorationDesignSelection(design, previous.decorationDesign), skipped: previous.skipped.filter(id => id !== "stage-decoration") }));
    setNotice(`Design #${design.number} — ${design.name} added to your plan. Personalize it below; a quotation is required.`);
    setPreview(null);
    requestAnimationFrame(() => { const editor = document.getElementById("decoration-customization"); editor?.focus({ preventScroll: true }); editor?.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }
  return <>
    <section id="decoration-designs" className="stage-design-catalogue" aria-labelledby="decoration-designs-title">
      <div className="section-heading"><div><p className="eyebrow">The original Nyra design collection</p><h2 id="decoration-designs-title">Find your setting.</h2></div><p>Ten reference designs from our catalogue.<br />Every setting is tailored through a personal quotation.</p></div>
      <div className="decoration-filters" role="group" aria-label="Filter decoration designs">{[{ id: "all", label: "All Designs" }, ...decorationCategories].map(category => <button type="button" key={category.id} aria-pressed={filter === category.id} onClick={() => setFilter(category.id)}>{category.label}</button>)}</div>
      <p className="decoration-result-count" role="status">{filter === "all" ? 10 : decorationDesigns.filter(design => design.category === filter).length} reference designs</p>
      {decorationCategories.filter(category => filter === "all" || category.id === filter).map(category => <section className="decoration-design-category" key={category.id} aria-labelledby={`category-${category.id}`}><header><h3 id={`category-${category.id}`}>{category.title}</h3><p>{category.description}</p></header><div className="decoration-design-grid">{decorationDesigns.filter(design => design.category === category.id).map(design => {
        const selected = plan.decorationDesign?.id === design.id;
        return <article className={`decoration-design-card ${selected ? "design-selected" : ""}`} key={design.id} data-design={design.number}>
          <button className="decoration-design-image" type="button" onClick={() => setPreview(design)} aria-label={`Preview Design #${design.number}: ${design.name}`}><Image {...design.image} unoptimized alt={`Design #${design.number}: ${design.name} — reference design from the original catalogue`} /></button>
          <div className="decoration-design-body"><p className="eyebrow">Design #{design.number} · Reference design</p><h4>{design.name}</h4><DesignDetails design={design} /><div className="decoration-design-actions"><p className="decoration-quote">Request a Personalized Quote</p><button type="button" className="button button-outline" onClick={() => setPreview(design)} aria-label={`View Design #${design.number}: ${design.name}`}>View Design</button><button type="button" className="button button-wine" disabled={!ready} aria-pressed={selected} aria-label={`Select This Design: #${design.number} — ${design.name}`} onClick={() => selectDesign(design)}>{selected ? "Selected · Edit Design" : "Select This Design"}</button></div></div>
        </article>;
      })}</div></section>)}
      <p className="plan-feedback" role="status">{notice}</p>
      <DecorationCatalogueLinks />
      <p className="sample-note">Reference designs / sample concepts from the supplied catalogue. These images are not presented as completed Nyra events.</p>
    </section>
    <section className="decoration-style-guide" aria-labelledby="decoration-guide-title"><p className="eyebrow">Consider the mood of your occasion</p><h2 id="decoration-guide-title">Quick Style & Occasion Guide</h2><div className="table-scroll" role="region" tabIndex={0} aria-label="Decoration style and occasion comparison"><table><caption>Original catalogue theme comparison</caption><thead><tr><th scope="col">Design</th><th scope="col">Theme Category</th><th scope="col">Primary Color Palette</th><th scope="col">Ideal Occasion</th></tr></thead><tbody>{decorationStyleGuide.map(row => <tr key={row.designs}><th scope="row">{row.designs}</th><td>{row.category}</td><td>{row.palette}</td><td>{row.occasion}</td></tr>)}</tbody></table></div></section>
    <DecorationDesignSelection />
    {preview && <DesignLightbox key={preview.id} design={preview} selected={plan.decorationDesign?.id === preview.id} onClose={() => setPreview(null)} onSelect={() => selectDesign(preview)} />}
  </>;
}

"use client";

import { useState } from "react";
import { categories, projects, type Category } from "@/content/portfolio";
import { ProjectCard } from "./Editorial";

export function PortfolioGallery() {
  const [category, setCategory] = useState<Category | "All events">("All events");
  const visible = projects.filter(project => category === "All events" || project.category === category);
  return <section className="container portfolio-section" aria-label="Event concepts">
    <div className="filter-row" role="group" aria-label="Filter event concepts">{(["All events", ...categories] as const).map(filter => <button key={filter} className={`filter-button ${category === filter ? "active" : ""}`} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>)}</div>
    <p className="gallery-count" role="status" aria-live="polite">{visible.length} {visible.length === 1 ? "concept" : "concepts"}{category !== "All events" ? ` · ${category}` : " to explore"}</p>
    <div className="portfolio-grid">{visible.map((project, i) => <ProjectCard project={project} key={project.slug} priority={i < 2} />)}</div>
    <p className="sample-note">A note on our gallery: these are sample concepts with reference photography, shared to help you imagine the possibilities. They are not completed client projects.</p>
  </section>;
}

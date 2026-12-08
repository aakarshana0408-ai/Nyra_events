import Image from "next/image";
import Link from "next/link";
import { process } from "@/content/site";
import type { Project } from "@/content/portfolio";

export function PageIntro({ eyebrow, title, italic, text }: { eyebrow: string; title: string; italic?: string; text: string }) {
  return <section className="page-intro container"><p className="eyebrow">{eyebrow}</p><h1>{title}{italic && <><br /><em>{italic}</em></>}</h1><p className="intro-copy">{text}</p></section>;
}

export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return <article className="project-card"><Link href={`/portfolio/${project.slug}`} className="project-image image-link"><Image src={project.image} alt={project.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 45vw" priority={priority} /><span className="image-tag">{project.sample ? "Sample concept" : project.category}</span><span className="image-view">View concept</span></Link><div className="project-info"><div><p className="eyebrow">{project.category}</p><h3><Link href={`/portfolio/${project.slug}`}>{project.title}</Link></h3><p>{project.subtitle}</p></div><span className="project-symbol" aria-hidden="true">✳</span></div></article>;
}

export function PlanningProcess() {
  return <section className="process-section section-space"><div className="container"><div className="section-heading"><div><p className="eyebrow">From the first hello to the final detail</p><h2>A thoughtful process.<br /><em>A beautiful experience.</em></h2></div><p>Clear steps, open conversations and a little room for magic. Here’s how it comes together.</p></div><div className="process-grid">{process.map(step => <article key={step.stage}><div className="process-line"><span /></div><p className="eyebrow">{step.stage}</p><h3>{step.title}</h3><p>{step.text}</p></article>)}</div></div></section>;
}

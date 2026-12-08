import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryCTA } from "@/components/Footer";
import { ProjectCard } from "@/components/Editorial";
import { projects } from "@/content/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const dynamicParams = false;
export function generateStaticParams() { return projects.map(project => ({ slug: project.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(project => project.slug === slug);
  if (!project) return {};
  return pageMetadata(project.title, project.subtitle + ". " + (project.sample ? "A sample event design concept with reference photography." : "Explore the event brief, gallery and scope of work."), `/portfolio/${slug}`);
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(project => project.slug === slug);
  if (!project) notFound();
  const nextProject = projects[(projects.indexOf(project) + 1) % projects.length];
  return <><div className="container project-heading"><Link href="/portfolio" className="text-link">All event concepts</Link><p className="eyebrow">{project.category} {project.sample && "· Sample concept"}</p><h1>{project.title}</h1><p className="intro-copy">{project.subtitle}</p></div><div className="project-cover"><Image src={project.image} alt={project.alt} fill priority sizes="100vw" /></div><section className="project-brief container section-space"><div><p className="eyebrow">{project.sample ? "The creative direction" : "The event brief"}</p><h2>{project.sample ? "A feeling to build on." : "The story behind the day."}</h2><p>{project.brief}</p></div><div><p className="eyebrow">{project.sample ? "Proposed scope" : "Scope of work"}</p><ul className="scope-list">{project.scope.map(item => <li key={item}>{item}</li>)}</ul>{project.inviteUrl && <a href={project.inviteUrl} className="text-link" target="_blank" rel="noopener noreferrer">Explore the digital invitation</a>}</div></section><section className="project-gallery container" aria-label="Concept gallery">{project.gallery.map((image, index) => <div className="detail-gallery-image" key={`${image.src}-${index}`}><Image src={image.src} alt={image.alt} fill sizes="(max-width: 700px) 100vw, 50vw" /></div>)}</section><div className="container more-project"><p className="eyebrow">Another possibility</p><h2>Keep imagining.</h2><ProjectCard project={nextProject} /></div><EnquiryCTA /></>;
}

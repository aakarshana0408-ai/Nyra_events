import Image from "next/image";
import Link from "next/link";
import { ServiceDirectory } from "@/components/planning/ServiceDirectory";
import { Flower } from "@/components/Brand";
import { DesignYourEventFeature } from "@/components/DesignYourEventFeature";
import { EnquiryCTA } from "@/components/Footer";
import { PlanningProcess, ProjectCard } from "@/components/Editorial";
import { EventCategories } from "@/components/EventCategories";
import { eventCategories } from "@/content/event-categories";
import { projects } from "@/content/portfolio";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import heroImage from "../../public/images/hero-luxury-event.webp";
import "./hero.css";

export const metadata = pageMetadata("Beautifully designed. Thoughtfully managed.", site.description, "/");

export default function Home() {
  return <>
    <section className="hero hero-editorial" aria-labelledby="hero-title">
      <Image src={heroImage} alt="Ivory flowers and a refined reception table beside sunlit stone arches, an original generated event concept" fill preload fetchPriority="high" sizes="100vw" quality={85} placeholder="blur" className="hero-photo" />
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-content container"><p className="eyebrow hero-eyebrow"><span />For the moments that become memories</p><h1 id="hero-title">Beautifully designed.<br /><em>Thoughtfully<br className="desktop-break" /> managed.</em></h1><p className="hero-description">Your story. Your celebration. Every detail,<br className="desktop-break" /> brought together with care.</p><div className="hero-actions"><Link href="/curate-your-event" className="button button-ivory">Plan Your Event</Link><Link href="/portfolio" className="button button-glass">Explore Our Work</Link></div></div>
      <div className="hero-footer container"><a href="#welcome" className="hero-scroll">Discover our approach<span aria-hidden="true" className="scroll-line" /></a><div className="hero-caption"><span className="caption-line" />Ivory, beautifully considered.<span className="hero-sample">Concept inspiration · Generated imagery</span></div></div>
    </section>
    <div className="occasion-strip" aria-label="Occasions we plan">{eventCategories.map(category => <Link href={`/events/${category.id}`} key={category.id}>{category.title}</Link>)}</div>
    <section id="welcome" className="welcome-section container section-space"><p className="eyebrow">Welcome to NYRA EVENT MANAGEMENT CENTER</p><h2>Some days deserve<br /><em>more than ordinary.</em></h2><div className="welcome-copy"><p>A wedding filled with meaning. A gathering that brings people closer. A milestone you’ll always remember.</p><p>We bring thoughtful planning and considered design to your occasion, so every detail feels connected — and every moment feels like you.</p><Link href="/about" className="text-link">The thought behind the celebration</Link></div><Flower className="welcome-flower" /></section>
    <EventCategories home />
    <DesignYourEventFeature />
    <ServiceDirectory showCatalogueLinks />
    <section className="curate-home container"><p className="eyebrow">More than a beautiful idea</p><h2>Curate Your Event.<br /><em>Bring every detail together.</em></h2><p>Choose your packages, collect inspiration and explore a live estimate. Your personal plan stays with you as your ideas take shape.</p><div className="action-row"><Link href="/curate-your-event" className="button button-wine">Begin curating</Link><Link href="/my-event" className="text-link">Open my event plan</Link></div></section>
    <section className="work-section container section-space"><div className="section-heading"><div><p className="eyebrow">A glimpse of what could be</p><h2>Imagined with care.<br /><em>Made to inspire.</em></h2></div><div><p>A few creative directions for your next occasion.<br />Your own story will be entirely yours.</p><Link href="/portfolio" className="text-link">Explore all concepts</Link></div></div><div className="home-projects"><ProjectCard project={projects[0]} /><ProjectCard project={projects[1]} /></div><p className="sample-note">Sample concepts with reference photography. A starting point for your imagination.</p></section>
    <section className="philosophy-section"><div className="philosophy-image"><Image src="/images/garden.jpg" alt="An outdoor celebration setting surrounded by green trees and thoughtful floral details" fill sizes="(max-width: 700px) 100vw, 50vw" /></div><div className="philosophy-content"><Flower /><p className="eyebrow">Our approach</p><h2>Present for the details.<br /><em>So you can be present<br />for the moment.</em></h2><p>We believe the most beautiful events feel effortless. Behind that feeling is a clear plan, a shared vision and care for the details you might never see.</p><p>From your first idea to the way the day unfolds, we work with you to bring it all together.</p><Link href="/about" className="text-link">Get to know NYRA EVENT MANAGEMENT CENTER</Link></div></section>
    <PlanningProcess />
    {site.testimonials.length > 0 && <section className="testimonials container section-space"><p className="eyebrow">Words from our clients</p>{site.testimonials.map(item => <figure key={item.name}><blockquote>“{item.quote}”</blockquote><figcaption>{item.name} · {item.occasion}</figcaption></figure>)}</section>}
    <EnquiryCTA />
  </>;
}

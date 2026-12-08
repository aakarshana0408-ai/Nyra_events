"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/content/site";
import { Brand } from "./Brand";
import { planningServices } from "@/content/planning";
import { eventCategories } from "@/content/event-categories";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const serviceMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { setOpen(false); if (serviceMenu.current) serviceMenu.current.open = false; }, [pathname]);
  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) { if (serviceMenu.current && !serviceMenu.current.contains(event.target as Node)) serviceMenu.current.open = false; }
    document.addEventListener("click", closeOnOutsideClick);
    return () => document.removeEventListener("click", closeOnOutsideClick);
  }, []);
  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); }
      if (event.key === "Escape" && serviceMenu.current?.open) { serviceMenu.current.open = false; serviceMenu.current.querySelector("summary")?.focus(); }
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open]);
  return <header className="site-header">
    <div className="header-inner">
      <Brand />
      <nav aria-label="Main navigation" className="desktop-nav">
        {navigation.map(item => item.href === "/services" ? <details ref={serviceMenu} className="services-menu" key={item.href}><summary>Services</summary><div className="services-dropdown"><Link href="/services" onClick={() => { if (serviceMenu.current) serviceMenu.current.open = false; }}>Explore all services</Link>{eventCategories.map(category => <Link className="nav-occasion" key={category.id} href={`/events/${category.id}`} onClick={() => setOpen(false)}>{category.title}</Link>)}{planningServices.map(service => <Link key={service.id} href={`/services/${service.id}`} onClick={() => { if (serviceMenu.current) serviceMenu.current.open = false; }}>{service.title}</Link>)}</div></details> : <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
        <Link href="/curate-your-event" aria-current={pathname === "/curate-your-event" ? "page" : undefined}>Curate Your Event</Link>
        <Link href="/my-event" className="nav-my-event" aria-current={pathname === "/my-event" ? "page" : undefined}>My event</Link>
      </nav>
      <Link href="/contact" className="button button-wine header-cta">Contact Us</Link>
      <button ref={toggle} className={`menu-toggle ${open ? "is-open" : ""}`} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><span /><span /></button>
    </div>
    <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav" hidden={!open}>
      {[...navigation, { label: "Contact Us", href: "/contact" }].map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</Link>)}
      <Link href="/curate-your-event" onClick={() => setOpen(false)}>Curate Your Event</Link><Link href="/my-event" onClick={() => setOpen(false)}>My event dashboard</Link><details className="mobile-services-menu"><summary>Browse service categories</summary>{eventCategories.map(category => <Link className="nav-occasion" key={category.id} href={`/events/${category.id}`} onClick={() => setOpen(false)}>{category.title}</Link>)}{planningServices.map(service => <Link key={service.id} href={`/services/${service.id}`} onClick={() => setOpen(false)}>{service.title}</Link>)}</details>
    </nav>
  </header>;
}

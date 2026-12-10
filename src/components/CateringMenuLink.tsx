import type { ReactNode } from "react";
import { cateringCatalogue } from "@/content/catering";

export function MenuBookIcon() {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5.5C9.5 3.7 6 3.3 2.5 4.5v15C6 18.3 9.5 18.7 12 20.5c2.5-1.8 6-2.2 9.5-1v-15C18 3.3 14.5 3.7 12 5.5Z" /><path d="M12 5.5v15M5.5 8c1.2-.1 2.5.1 3.5.5M15 8.5c1-.4 2.3-.6 3.5-.5" /></svg>;
}

export function CateringMenuLink({ children, variant = "text", className = "", showBook = false }: { children: ReactNode; variant?: "text" | "button"; className?: string; showBook?: boolean }) {
  return <a href={cateringCatalogue.url} target="_blank" rel="noopener noreferrer" className={`menu-catalogue-link ${variant === "button" ? "button button-wine" : "text-link"} ${className}`}>
    {showBook && <MenuBookIcon />}
    <span>{children}</span>
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4h9v9M16 4 5 15" /></svg>
    <span className="sr-only"> (opens in a new tab)</span>
  </a>;
}

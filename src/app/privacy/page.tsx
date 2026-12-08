import { PageIntro } from "@/components/Editorial";
import { privacy } from "@/content/privacy";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Privacy policy", "How NYRA EVENT MANAGEMENT CENTER handles information you choose to share through an event enquiry.", "/privacy");
export default function Privacy() {
  return <><PageIntro eyebrow="Your information, handled thoughtfully" title="Privacy policy" text="How information shared with NYRA EVENT MANAGEMENT CENTER is collected and handled." /><article className="privacy-content container"><p className="draft-note">Draft policy for this local preview. Business contact details, providers and retention arrangements need to be confirmed before launch.</p>{privacy.map(section => <section key={section.title}><h2>{section.title}</h2><p>{section.text}</p></section>)}{site.contact.email && <p>For privacy enquiries, contact <a className="text-link" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.</p>}</article></>;
}

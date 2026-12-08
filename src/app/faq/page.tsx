import Link from "next/link";
import { PageIntro } from "@/components/Editorial";
import { EnquiryCTA } from "@/components/Footer";
import { faqs } from "@/content/faqs";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Frequently asked questions", "Practical answers about event enquiries, planning timelines, custom proposals, décor, vendor coordination and event-day support.", "/faq");

export default function FAQ() {
  return <><PageIntro eyebrow="A little clarity before we begin" title="Good questions." italic="Thoughtful answers." text="A few things you might be wondering as you start imagining your occasion." /><section className="faq-layout container"><aside><h2>Let’s make<br /><em>things simple.</em></h2><p>Every event is different. If your question is more personal, we’d love to hear it.</p><Link href="/contact" className="text-link">Start a conversation</Link></aside><div className="faq-list">{faqs.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true" className="faq-plus" /></summary><div className="faq-answer"><p>{item.answer}</p></div></details>)}</div></section><EnquiryCTA /></>;
}

import Image from "next/image";
import { cateringCatalogue } from "@/content/catering";
import { CateringMenuLink, MenuBookIcon } from "./CateringMenuLink";

export function CateringMenuFeature() {
  return <section className="catering-menu-feature" aria-labelledby="catering-menu-title">
    <figure className="catering-menu-preview">
      <Image {...cateringCatalogue.cover} sizes="(max-width: 700px) 210px, 264px" />
      <figcaption>Our digital menu catalogue</figcaption>
    </figure>
    <div className="catering-menu-copy">
      <p className="eyebrow"><MenuBookIcon /><span>{cateringCatalogue.eyebrow}</span></p>
      <h2 id="catering-menu-title">{cateringCatalogue.title}</h2>
      <p className="catering-menu-description">{cateringCatalogue.description}</p>
      <CateringMenuLink variant="button">View Interactive Menu</CateringMenuLink>
      <p className="catering-menu-support">{cateringCatalogue.supportingText}</p>
    </div>
  </section>;
}

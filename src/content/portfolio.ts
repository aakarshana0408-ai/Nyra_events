export type Category = "Weddings" | "Corporate" | "Private Celebrations";
export type Project = {
  slug: string; title: string; category: Category; subtitle: string;
  image: string; alt: string; sample: boolean; brief: string;
  scope: string[]; gallery: { src: string; alt: string }[];
  inviteUrl?: string;
};

// Reference photography illustrates sample concepts, not completed Nyra events.
// For real work, replace the copy and photographs, then set sample to false.
export const projects: Project[] = [
  {
    slug: "a-celebration-rooted-in-tradition", title: "Rooted in tradition", category: "Weddings",
    subtitle: "A South Indian wedding concept", image: "/images/wedding.jpg",
    alt: "An Indian wedding ceremony framed by golden pillars and cascading flowers", sample: true,
    brief: "A design direction inspired by the warmth of South Indian wedding traditions. Jasmine, brass and a restrained ivory palette create a setting where the ceremony remains the heart of the celebration. These reference photographs illustrate a proposed mood, rather than an event produced by NYRA EVENT MANAGEMENT CENTER.",
    scope: ["Ceremony design direction", "Traditional floral inspiration", "Warm lighting concept", "Proposed ceremony and reception flow"],
    gallery: [{ src: "/images/wedding.jpg", alt: "A floral canopy above an Indian wedding ceremony" }, { src: "/images/haldi.jpg", alt: "Traditional marigold décor and ceremonial vessels" }],
  },
  {
    slug: "an-evening-in-bloom", title: "An evening in bloom", category: "Private Celebrations",
    subtitle: "An intimate celebration concept", image: "/images/private.jpg",
    alt: "A softly lit dinner setting with flowers, candles and elegant glassware", sample: true,
    brief: "A small gathering with a generous sense of occasion. Soft flowers, layered table settings and the glow of candlelight set the tone for an unhurried evening. This sample concept explores an atmosphere; guest numbers, venue and production would be shaped around your brief.",
    scope: ["Intimate dinner design", "Floral and tabletop styling", "Candlelight and lighting direction", "Proposed guest experience"],
    gallery: [{ src: "/images/private.jpg", alt: "An intimate dinner table set for a celebration" }, { src: "/images/details.jpg", alt: "Reception styling with flowers and candles" }],
  },
  {
    slug: "a-gathering-with-purpose", title: "A gathering with purpose", category: "Corporate",
    subtitle: "A contemporary corporate concept", image: "/images/corporate.jpg",
    alt: "A modern conference venue ready for a professional event", sample: true,
    brief: "An uncluttered, contemporary direction for a professional gathering. Clear sightlines, a considered guest journey and focused production keep the experience aligned with the purpose of the event. This is an illustrative concept, with the final scope to follow a real business brief.",
    scope: ["Brand-led event direction", "Stage and space planning", "Proposed production coordination", "Run-of-show development"],
    gallery: [{ src: "/images/corporate.jpg", alt: "A contemporary conference and presentation space" }],
  },
  {
    slug: "marigold-mornings", title: "Marigold mornings", category: "Weddings",
    subtitle: "A joyful pre-wedding concept", image: "/images/haldi.jpg",
    alt: "Bright marigold flowers and traditional decorative pots at a Haldi ceremony", sample: true,
    brief: "A warm, sunlit palette for the celebrations before the wedding. Marigolds, natural textures and a relaxed flow create a joyful setting for family and friends. This reference-led sample is a starting point for a personal design conversation.",
    scope: ["Haldi and mehendi design direction", "Floral colour story", "Traditional material inspiration", "Proposed celebration schedule"],
    gallery: [{ src: "/images/haldi.jpg", alt: "Marigold garlands and traditional Indian ceremony décor" }, { src: "/images/celebration.jpg", alt: "A colourful Indian celebration setting" }],
  },
];

export const categories: Category[] = ["Weddings", "Corporate", "Private Celebrations"];

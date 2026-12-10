// Transcribed from the owner's original four-page stage catalogue.
// Keep numbers, image associations and descriptions together when editing.
export const decorationCatalogue = {
  pdf: "/catalogues/Nyra-Stage-Decoration-Catalogue.pdf",
  filename: "Nyra-Stage-Decoration-Catalogue.pdf",
  sha256: "5c47912314540462f9f5a44fa1780dc4111e91b954be564ae5db7b074a1dfd77",
  eyebrow: "CURATED WEDDING & EVENT DECOR PORTFOLIO",
  title: "Stage Decoration & Design Catalogue",
  description: "Bespoke stage concepts crafted for Muhurthams, Receptions, Engagements, and Grand Traditional Celebrations—customizable in floral selection, color palette, and venue scale.",
};

export const decorationCategories = [
  { id: "contemporary-floral", label: "Contemporary & Floral", title: "Contemporary & Floral Ring Stages", description: "Modern, romantic setups ideal for evening receptions, engagements, and sangeets." },
  { id: "south-indian-heritage", label: "South Indian Heritage", title: "Traditional South Indian & Heritage Themes", description: "Rooted in cultural elegance, featuring fresh jasmine, temple carvings, and brass accents." },
  { id: "grand-royal-temple", label: "Grand Royal & Temple", title: "Grand Royal & Temple Mandapams", description: "Opulent, large-scale structures designed for high-guest-count weddings and luxury venues." },
] as const;

export type DecorationCategory = typeof decorationCategories[number]["id"];
export type DecorationDesign = { id: string; number: string; name: string; category: DecorationCategory; style: string; keyElements: string; bestFor: string; image: { src: string; width: number; height: number }; pdfPage: number; pdfImageXref: number };

export const decorationDesigns: DecorationDesign[] = [
  {
    id: "design-01", number: "01", name: "Warm Amber & Ivory Ring", category: "contemporary-floral",
    style: "Modern Drape & Floral Arch",
    keyElements: "Warm orange pleated backdrop curtains, lush ivory-and-blush circular floral ring, and a cream-and-gold curved loveseat.",
    bestFor: "Receptions & Engagement Ceremonies",
    image: { src: "/images/decoration/design-01.webp", width: 600, height: 360 }, pdfPage: 1, pdfImageXref: 56,
  },
  {
    id: "design-02", number: "02", name: "Coral Blush & Gold Accent Stage", category: "contemporary-floral",
    style: "Vibrant Floral Ring",
    keyElements: "Golden draped backdrop paired with a full pink-and-peach floral arch, glowing floral pedestals, and a vintage tufted settee.",
    bestFor: "Engagements & Intimate Receptions",
    image: { src: "/images/decoration/design-02.webp", width: 600, height: 453 }, pdfPage: 1, pdfImageXref: 57,
  },
  {
    id: "design-03", number: "03", name: "Soft Pastel & Hanging Chandelier Frame", category: "contemporary-floral",
    style: "Elegant Light-Toned Backdrop",
    keyElements: "Cream and soft yellow textured panels, pastel floral ring accented with hanging crystal droplets, and a white-and-gold royal sofa.",
    bestFor: "Daytime Weddings & Pastel Receptions",
    image: { src: "/images/decoration/design-03.webp", width: 432, height: 653 }, pdfPage: 2, pdfImageXref: 58,
  },
  {
    id: "design-04", number: "04", name: "Emerald Garden & Crimson Rose Arch", category: "contemporary-floral",
    style: "Lush Botanical & Floral Frame",
    keyElements: "Full greenery-wrapped pillars with cascading white vines, red and white roses, central floral ring, and three-piece gold seating.",
    bestFor: "Grand Indoor Receptions",
    image: { src: "/images/decoration/design-04.webp", width: 600, height: 333 }, pdfPage: 2, pdfImageXref: 59,
  },
  {
    id: "design-05", number: "05", name: "Heritage Carved Door & Jasmine Strings", category: "south-indian-heritage",
    style: "Authentic South Indian Traditional",
    keyElements: "Antique carved wooden temple doors, dense curtains of white jasmine (malli) and red lotus buds, banana leaves, brass lamps, and carved wood sofa.",
    bestFor: "Muhurtham, Traditional Weddings & Housewarmings",
    image: { src: "/images/decoration/design-05.webp", width: 432, height: 680 }, pdfPage: 3, pdfImageXref: 60,
  },
  {
    id: "design-06", number: "06", name: "Grand Jasmine & Magenta Rose Mandapam", category: "south-indian-heritage",
    style: "Floral Pillar & Aisle Walkway",
    keyElements: "Thick alternating bands of jasmine buds and vibrant magenta roses covering entrance pillars, arches, and backdrop, lined with brass urulis.",
    bestFor: "Traditional Weddings & Temple-Style Celebrations",
    image: { src: "/images/decoration/design-06.webp", width: 600, height: 680 }, pdfPage: 3, pdfImageXref: 61,
  },
  {
    id: "design-07", number: "07", name: "Ivory Canopy & Crystal Cascade Mandap", category: "grand-royal-temple",
    style: "Minimalist Luxury Mandap",
    keyElements: "Open-concept four-pillar mandap wrapped in white and blush roses, ceiling filled with hanging crystal strands, and brass ceremonial lamps.",
    bestFor: "Luxury Hall Weddings & Daytime Ceremonies",
    image: { src: "/images/decoration/design-07.webp", width: 444, height: 626 }, pdfPage: 3, pdfImageXref: 62,
  },
  {
    id: "design-08", number: "08", name: "Imperial Gold & Crimson Drape Stage", category: "grand-royal-temple",
    style: "Royal Palace Theme",
    keyElements: "Heavy gold satin swags, multi-colored marigold and rose garlands, ornate golden pillars, and dual royal wedding chairs.",
    bestFor: "Large-Scale Traditional Weddings",
    image: { src: "/images/decoration/design-08.webp", width: 600, height: 333 }, pdfPage: 4, pdfImageXref: 63,
  },
  {
    id: "design-09", number: "09", name: "Golden Temple Pillar & Velvet Mandap", category: "grand-royal-temple",
    style: "Classic Muhurtham Architecture",
    keyElements: "Intricately carved gold temple pillars topped with a deep red rose border, white jasmine hangings, and crimson velvet backdrop curtains.",
    bestFor: "Traditional Muhurtham Ceremonies",
    image: { src: "/images/decoration/design-09.webp", width: 564, height: 693 }, pdfPage: 4, pdfImageXref: 64,
  },
  {
    id: "design-10", number: "10", name: "Royal Peacock & Carved Gold Heritage Stage", category: "grand-royal-temple",
    style: "Ultra-Luxury Custom Set",
    keyElements: "Expansive carved golden facade featuring peacock sculptures, illuminated lattice panels, red and white floral borders, and brass floral stands.",
    bestFor: "Grand Destination Weddings & Convention Centers",
    image: { src: "/images/decoration/design-10.webp", width: 600, height: 333 }, pdfPage: 4, pdfImageXref: 65,
  },
];

export const decorationStyleGuide = [
  { designs: "#01–#04", category: "Modern & Floral Ring", palette: "Amber, Coral, Pastel Cream, Red & Green", occasion: "Reception, Engagement" },
  { designs: "#05–#06", category: "South Indian Heritage", palette: "White Jasmine, Magenta, Antique Wood", occasion: "Muhurtham, Traditional Wedding" },
  { designs: "#07–#10", category: "Grand Royal Mandapam", palette: "Gold, Crimson Red, Ivory", occasion: "Grand Wedding, Luxury Reception" },
];

export const decorationPreferenceFields = [
  { key: "colourScheme", label: "Colour scheme" },
  { key: "flowerMaterial", label: "Fresh or premium artificial flowers" },
  { key: "floralSelection", label: "Floral selection" },
  { key: "seatingStyle", label: "Seating style" },
  { key: "stageDimensions", label: "Stage dimensions" },
  { key: "venueScale", label: "Venue scale" },
] as const;

export const findDecorationDesign = (id: string) => decorationDesigns.find(design => design.id === id);
export const decorationCategoryTitle = (id: string) => decorationCategories.find(category => category.id === id)?.title || "";

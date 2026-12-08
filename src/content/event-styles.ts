// Edit the complete lookbook here. Keep IDs stable: enquiry links use them.
// All photography is illustrative, licensed stock, never completed Nyra work.
export type EventStyle = {
  id: string;
  title: string;
  mood: string;
  description: string;
  eventType: string;
  image: { src: string; alt: string; position: string; credit: string; source: string };
  palette: { name: string; hex: string }[];
  details: { title: string; text: string }[];
};

export const eventStyles: EventStyle[] = [
  {
    id: "south-indian-heritage-wedding",
    title: "South Indian Heritage Wedding",
    mood: "Rooted in tradition. Rich in feeling.",
    description: "Warm ivory meets deep maroon in a celebration shaped by tradition. Jasmine garlands, the glow of brass lamps and a beautifully framed mandap bring a sense of warmth and meaning to the day.",
    eventType: "weddings",
    image: {
      src: "/images/wedding.jpg",
      alt: "An Indian wedding ceremony beneath a floral mandap, surrounded by brass details and warm light",
      position: "center 62%",
      credit: "AMISH THAKKAR / Unsplash",
      source: "https://unsplash.com/photos/BEdxXAiRfRM",
    },
    palette: [{ name: "Warm ivory", hex: "#F3EBDC" }, { name: "Deep maroon", hex: "#641E32" }, { name: "Brushed brass", hex: "#AD8C50" }, { name: "Leaf green", hex: "#526044" }],
    details: [
      { title: "Décor", text: "A traditional mandap with flowing jasmine garlands, maroon textiles and brass accents. Let the ceremony remain at the heart of the setting." },
      { title: "Lighting", text: "A warm, gentle glow around the mandap, with traditional brass lamps as focal points. Keep the atmosphere intimate and the rituals beautifully visible." },
      { title: "Table settings", text: "Ivory linen, considered brass details and small jasmine arrangements. Deep maroon napkins carry the ceremony’s palette through to the reception." },
    ],
  },
  {
    id: "garden-celebration",
    title: "Garden Celebration",
    mood: "Soft florals. Open skies. Easy conversation.",
    description: "A relaxed gathering with a romantic edge. Soft pinks and garden greens, seasonal flowers and a long outdoor tablescape create a setting that moves naturally from afternoon light into a candlelit evening.",
    eventType: "private",
    image: {
      src: "/images/lookbook/garden-celebration.jpg",
      alt: "An outdoor table set with pink flowers, glassware and candles for a garden celebration",
      position: "center 55%",
      credit: "Dmitry Zvolskiy / Pexels",
      source: "https://www.pexels.com/photo/table-setting-1721931/",
    },
    palette: [{ name: "Petal pink", hex: "#E7C4C6" }, { name: "Garden green", hex: "#66745A" }, { name: "Soft cream", hex: "#F3ECDD" }, { name: "Rosewood", hex: "#A46A68" }],
    details: [
      { title: "Décor", text: "Seasonal flowers in loose, natural arrangements. Layer soft pink blooms with garden foliage and leave room for the beauty of the outdoor setting." },
      { title: "Lighting", text: "Make the most of the daylight, then introduce candlelight and softly strung lights as evening arrives. A warm glow keeps the tables inviting." },
      { title: "Table settings", text: "An outdoor tablescape with soft linen, clear glassware and low flowers. Add pink napkins and candles at varied heights for a gentle, collected feel." },
    ],
  },
  {
    id: "modern-corporate-evening",
    title: "Modern Corporate Evening",
    mood: "A clear purpose. A considered presence.",
    description: "Charcoal and champagne set a confident, understated tone. Sculptural lighting, refined stage styling and clean table settings create an evening that feels polished, welcoming and true to your brand.",
    eventType: "corporate",
    image: {
      src: "/images/lookbook/corporate-evening.jpg",
      alt: "A contemporary venue with warm architectural lighting, flowers and neatly arranged cocktail tables for an evening gathering",
      position: "center 55%",
      credit: "Matheus Bertelli / Pexels",
      source: "https://www.pexels.com/photo/hotel-banquet-hall-waiting-for-guests-16985178/",
    },
    palette: [{ name: "Charcoal", hex: "#303132" }, { name: "Champagne", hex: "#D7C3A0" }, { name: "Porcelain", hex: "#EEEAE2" }, { name: "Warm bronze", hex: "#997752" }],
    details: [
      { title: "Décor", text: "A refined stage with clean lines, a restrained brand presence and sculptural forms. Champagne accents add warmth to a charcoal foundation." },
      { title: "Lighting", text: "Sculptural lighting becomes part of the design. Focused stage lighting and warm pools of light guide attention without overwhelming the room." },
      { title: "Table settings", text: "Clean table settings, crisp linen and uncluttered glassware. Low arrangements and subtle champagne details leave space for conversation." },
    ],
  },
];

export const lookbookFeature = {
  image: eventStyles[1].image,
  eyebrow: "A feeling. A palette. A place to begin.",
  title: "Design Your Event",
  description: "Find a style that feels like you. Explore three considered concepts, from a heritage wedding to a garden gathering or a modern corporate evening.",
};

export function styleEnquiryHref(style: EventStyle) {
  return `/contact?${new URLSearchParams({ concept: style.id, event: style.eventType }).toString()}`;
}

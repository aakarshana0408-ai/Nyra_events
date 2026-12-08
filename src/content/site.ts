const officeStreet = "22B, HIG Colony, Phase 1";
const officeLocality = "Nolambur";
const officeAddress = `${officeStreet}, ${officeLocality}`;
export const site = {
  name: "NYRA EVENT MANAGEMENT CENTER",
  tagline: "Creating unforgettable celebrations, beautifully curated for you.",
  description: "NYRA EVENT MANAGEMENT CENTER in Nolambur creates thoughtfully designed weddings, engagements, birthdays, anniversaries, baby showers, reunions and private parties. Explore packages and curate your event.",
  // Add verified business details only. Empty values are hidden automatically.
  contact: {
    phone: "+91 6379916603",
    phones: ["+91 6379916603", "+91 9566110405"],
    email: "",
    whatsapp: "916379916603", // Confirmed WhatsApp-enabled by the business owner.
    instagram: "", // Full https:// URL
    mapEmbedUrl: `https://www.google.com/maps?output=embed&q=${encodeURIComponent(officeAddress)}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(officeAddress)}`,
    address: officeAddress,
    streetAddress: officeStreet,
    locality: officeLocality,
  },
  serviceAreas: [] as string[],
  team: [] as { name: string; role: string; image: string; bio: string }[],
  testimonials: [] as { quote: string; name: string; occasion: string }[],
  story: {
    heading: "A little more feeling. A lot of thought.",
    paragraphs: [
      "NYRA EVENT MANAGEMENT CENTER begins with a simple idea: a meaningful event should feel like you. The people, the setting, the little details — each has a part in the story.",
      "Our approach brings creative direction and practical planning together. We listen first, shape a clear concept, and work through the details with you, from the first conversation to the final moment.",
    ],
  },
};

export const navigation = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/portfolio" },
  { label: "About", href: "/about" },
  { label: "FAQs", href: "/faq" },
];

export const process = [
  { title: "A conversation", stage: "Consultation", text: "We start with you. Your occasion, your ideas, and what matters most to you." },
  { title: "A shared vision", stage: "Concept & proposal", text: "Your ideas become a considered concept, with a clear scope and a tailored proposal." },
  { title: "Every detail, connected", stage: "Coordination", text: "We bring the venue, creative partners, schedules and moving parts together." },
  { title: "Your moment to enjoy", stage: "Event-day execution", text: "With the agreed plan in place, we coordinate the day so you can be present." },
];

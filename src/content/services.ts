// Draft offerings: the business owner must confirm scope before public launch.
export const offeringsAreDraft = true;
export const featuredServiceIds = ["weddings", "corporate", "private"];

export const services = [
  {
    id: "weddings", title: "Weddings & receptions", shortTitle: "Weddings & receptions",
    eyebrow: "A celebration of your story", image: "/images/wedding.jpg",
    alt: "An Indian wedding ceremony beneath an elaborate floral canopy",
    summary: "Rooted in tradition. Refined in every detail. A wedding that feels entirely yours.",
    description: "From the ceremony to the reception, we shape a celebration around your traditions, your people and your personal style. Together, we build a clear plan for the moments that matter.",
    includes: ["Creative direction and event styling", "Venue and vendor coordination", "Ceremony and reception schedules", "Guest experience and event-day coordination"],
  },
  {
    id: "pre-wedding", title: "Engagements & pre-wedding events", shortTitle: "The celebrations before",
    eyebrow: "Let the celebrations begin", image: "/images/haldi.jpg",
    alt: "Marigold garlands and traditional vessels arranged for a Haldi ceremony",
    summary: "Engagements, haldi, mehendi and all the beautiful moments before the big day.",
    description: "A joyful beginning deserves its own atmosphere. We help connect each gathering through a shared story, while giving every celebration a distinct mood.",
    includes: ["Occasion-specific concepts", "Floral styling and décor", "Entertainment and vendor coordination", "Multi-event planning and schedules"],
  },
  {
    id: "private", title: "Birthdays & private celebrations", shortTitle: "Private celebrations",
    eyebrow: "Make a moment of it", image: "/images/private.jpg",
    alt: "An intimate candlelit dinner table with flowers and glassware",
    summary: "Intimate dinners, milestone birthdays and meaningful reasons to gather.",
    description: "Whether it is a milestone or a just-because gathering, we bring care to the setting, the flow and the small details that make your guests feel welcome.",
    includes: ["Personalised themes and table styling", "Venue and catering coordination", "Entertainment and lighting planning", "Guest flow and event-day support"],
  },
  {
    id: "corporate", title: "Corporate events", shortTitle: "Corporate gatherings",
    eyebrow: "Purpose, beautifully presented", image: "/images/corporate.jpg",
    alt: "A contemporary conference space prepared for a corporate gathering",
    summary: "Brand experiences and gatherings with a clear purpose and a thoughtful finish.",
    description: "From a team gathering to a brand occasion, we connect the event experience with your objectives. A clear brief guides the design, production and coordination.",
    includes: ["Event concepts aligned with your brand", "Venue and production coordination", "Stage, lighting and presentation planning", "Run-of-show and event-day management"],
  },
  {
    id: "design", title: "Event design & décor", shortTitle: "Design & décor",
    eyebrow: "The feeling is in the details", image: "/images/details.jpg",
    alt: "A carefully styled reception table with flowers and warm candlelight",
    summary: "A considered palette. A thoughtful setting. Details that bring everything together.",
    description: "A cohesive visual direction can transform a space. We explore colour, flowers, materials and light to create a setting that feels right for your occasion.",
    includes: ["Mood boards and colour palettes", "Floral and table design", "Entrance, stage and ceremony styling", "Décor installation coordination"],
  },
];

export const additionalServices = [
  { title: "Venue sourcing", text: "Shortlisting spaces around your occasion, guest count and preferences." },
  { title: "Vendor coordination", text: "Connecting creative partners, responsibilities and schedules." },
  { title: "Lighting & production", text: "Planning sound, light, staging and the technical flow with specialist partners." },
  { title: "Photography coordination", text: "Aligning your photographer's brief and schedule with the moments you want to remember." },
  { title: "Digital invitations", text: "Coordinating a digital invitation that carries your event's visual story." },
];

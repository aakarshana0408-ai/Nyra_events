export const eventCategories = [
  {
    id: "weddings-engagements", title: "Weddings & Engagements", shortTitle: "Weddings & Engagements",
    image: "/images/wedding.jpg", alt: "Floral mandap and warm details at a wedding concept setting",
    eyebrow: "The beginning of a beautiful chapter",
    description: "Traditions, shared promises and every gathering in between. A celebration shaped around your story, from an intimate engagement to a wedding across several days.",
    occasions: [
      { id: "traditional-wedding", label: "Traditional weddings" },
      { id: "engagement-ceremony", label: "Engagement ceremonies" },
      { id: "multi-day-wedding", label: "Multi-day weddings" },
      { id: "destination-wedding", label: "Destination weddings" },
      { id: "wedding-reception", label: "Wedding receptions" },
    ],
  },
  {
    id: "birthdays-anniversaries-baby-showers", title: "Birthdays, Anniversaries & Baby Showers", shortTitle: "Birthdays, Anniversaries & Baby Showers",
    image: "/images/garden.jpg", alt: "Flowers and a garden tablescape for a personal celebration concept",
    eyebrow: "Every milestone deserves a little magic",
    description: "Another year, a cherished anniversary or a new chapter about to begin. Thoughtful themes and personal touches make each milestone feel entirely your own.",
    occasions: [
      { id: "birthday-celebration", label: "Birthday celebrations" },
      { id: "anniversary-celebration", label: "Anniversary celebrations" },
      { id: "baby-shower", label: "Baby showers" },
      { id: "themed-celebration", label: "Themed celebrations" },
    ],
  },
  {
    id: "reunions-private-parties", title: "Reunions & Private Parties", shortTitle: "Reunions & Private Parties",
    image: "/images/private.jpg", alt: "Flowers and glassware at a table for a reunion or private party concept",
    eyebrow: "For the joy of being together",
    description: "Familiar faces, new memories and a reason to gather. We connect the setting, the food and the atmosphere so you can enjoy the people who matter.",
    occasions: [
      { id: "family-reunion", label: "Family reunions" },
      { id: "school-reunion", label: "School reunions" },
      { id: "college-reunion", label: "College reunions" },
      { id: "private-party", label: "Private parties" },
    ],
  },
];
export type EventCategory = typeof eventCategories[number];
export const officialEventTypes = eventCategories.flatMap(category => category.occasions);
export function findOccasion(value: string) {
  return officialEventTypes.find(occasion => occasion.id === value || occasion.label.toLowerCase() === value.toLowerCase());
}
export function findEventCategory(value: string) {
  return eventCategories.find(category => category.id === value || category.title === value || category.occasions.some(occasion => occasion.id === value || occasion.label === value));
}

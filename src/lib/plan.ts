import { z } from "zod";
import { cateringChoices, decorationThemes, estimateRules, planningServices, sampleVenues, tierNames, type PlanningService } from "../content/planning";
import { eventStyles } from "../content/event-styles";
import { decorationCategoryTitle, decorationPreferenceFields, findDecorationDesign, type DecorationDesign } from "../content/decoration";

const decorationPreferencesSchema = z.object({
  colourScheme: z.string().max(200).default(""), flowerMaterial: z.string().max(200).default(""),
  floralSelection: z.string().max(200).default(""), seatingStyle: z.string().max(200).default(""),
  stageDimensions: z.string().max(200).default(""), venueScale: z.string().max(200).default(""),
});
export const decorationDesignSelectionSchema = z.object({
  id: z.string().max(40), number: z.string().max(2), name: z.string().max(150),
  category: z.string().max(60), image: z.string().max(200),
  preferences: decorationPreferencesSchema, requirements: z.string().max(1500).default(""),
}).superRefine((selection, ctx) => {
  const design = findDecorationDesign(selection.id);
  if (!design || selection.number !== design.number || selection.name !== design.name || selection.category !== design.category || selection.image !== design.image.src) {
    ctx.addIssue({ code: "custom", message: "The decoration design must match the original catalogue.", path: ["id"] });
  }
});
export type DecorationDesignSelection = z.infer<typeof decorationDesignSelectionSchema>;
export function newDecorationDesignSelection(design: DecorationDesign, previous?: DecorationDesignSelection | null): DecorationDesignSelection {
  return {
    id: design.id, number: design.number, name: design.name, category: design.category, image: design.image.src,
    preferences: previous?.preferences || { colourScheme: "", flowerMaterial: "", floralSelection: "", seatingStyle: "", stageDimensions: "", venueScale: "" },
    requirements: previous?.requirements || "",
  };
}

export const selectionSchema = z.object({
  tier: z.enum(tierNames),
  extras: z.array(z.string().max(60)).max(20).default([]),
  choices: z.record(z.string().max(50), z.string().max(500)).refine(value => Object.keys(value).length <= 25, "Too many custom requirements.").default({}),
  notes: z.string().max(1500).default(""),
});
export const planSchema = z.object({
  version: z.literal(1),
  event: z.object({ type: z.string().max(80), date: z.string().max(10).refine(value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value)), location: z.string().max(200), guests: z.number().int().min(0).max(100000), budget: z.number().int().min(0).max(1000000000) }),
  selections: z.record(z.string(), selectionSchema),
  inspirations: z.array(z.string().max(100)).max(20),
  skipped: z.array(z.string().max(100)).max(11),
  completedSteps: z.array(z.number().int().min(0).max(10)).max(11),
  decorationDesign: decorationDesignSelectionSchema.nullable().default(null),
}).superRefine((plan, ctx) => {
  if (Object.keys(plan.selections).length > 11) ctx.addIssue({ code: "custom", message: "Too many services.", path: ["selections"] });
  for (const [id, selection] of Object.entries(plan.selections)) {
    const service = planningServices.find(service => service.id === id);
    if (!service) { ctx.addIssue({ code: "custom", message: "Unknown service.", path: ["selections", id] }); continue; }
    if (selection.extras.some(extra => !service.options.some(option => option.id === extra))) ctx.addIssue({ code: "custom", message: "Unknown additional service.", path: ["selections", id, "extras"] });
    const numeric: Record<string, [number, number]> = { quantity: [0, 100000], rooms: [0, 1000], nights: [1, 30], hours: [1, 12], looks: [1, 10], budget: [0, 1000000000] };
    for (const [key, [min, max]] of Object.entries(numeric)) {
      const value = selection.choices[key];
      if (value && (!/^\d+$/.test(value) || Number(value) < min || Number(value) > max)) ctx.addIssue({ code: "custom", message: `Invalid ${key}.`, path: ["selections", id, "choices", key] });
    }
    const enumerated: Record<string, string[]> = id === "food-catering" ? { diet: cateringChoices.diet.map(value => value.id), cuisine: cateringChoices.cuisine.map(value => value.id), serving: cateringChoices.serving.map(value => value.id) } : id === "stage-decoration" ? { theme: decorationThemes.map(value => value.id), stage: Object.keys(estimateRules.stageFactors), flowers: Object.keys(estimateRules.flowerFactors) } : id === "venue-capacity" ? { venue: sampleVenues.map(value => value.id) } : {};
    for (const [key, allowed] of Object.entries(enumerated)) {
      const value = selection.choices[key];
      if (value && !allowed.includes(value)) ctx.addIssue({ code: "custom", message: `Invalid ${key}.`, path: ["selections", id, "choices", key] });
    }
    if (id === "food-catering" && selection.choices.meals && selection.choices.meals.split(",").some(value => !["breakfast", "lunch", "dinner"].includes(value))) ctx.addIssue({ code: "custom", message: "Invalid meal service.", path: ["selections", id, "choices", "meals"] });
  }
  if (plan.skipped.some(id => !planningServices.some(service => service.id === id))) ctx.addIssue({ code: "custom", message: "Unknown skipped service.", path: ["skipped"] });
  if (plan.inspirations.some(id => !decorationThemes.some(theme => theme.id === id) && !eventStyles.some(style => style.id === id))) ctx.addIssue({ code: "custom", message: "Unknown inspiration.", path: ["inspirations"] });
});
export type EventPlan = z.infer<typeof planSchema>;
export type Selection = z.infer<typeof selectionSchema>;
export const emptyPlan = (): EventPlan => ({ version: 1, event: { type: "", date: "", location: "", guests: 0, budget: 0 }, selections: {}, inspirations: [], skipped: [], completedSteps: [], decorationDesign: null });
export const newSelection = (tier: Selection["tier"] = "Essential"): Selection => ({ tier, extras: [], choices: {}, notes: "" });
export const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const numberChoice = (value: string | undefined, fallback: number, max = 100000) => value && Number.isFinite(Number(value)) ? Math.min(max, Math.max(0, Number(value))) : fallback;
const factor = (options: { id: string; factor: number }[], value: string | undefined) => options.find(option => option.id === value)?.factor || 1;

export type EstimateLine = { id: string; title: string; tier: Selection["tier"]; cost: number | null; formula: string; extras: string[]; warnings: string[] };
export function serviceEstimate(service: PlanningService, selection: Selection, plan: EventPlan): EstimateLine {
  const pkg = service.packages.find(pkg => pkg.tier === selection.tier)!;
  const choices = selection.choices;
  const additional = service.options.filter(option => selection.extras.includes(option.id) && !pkg.optionIds.includes(option.id));
  const fixedExtras = additional.filter(option => !option.perUnit).reduce((sum, option) => sum + option.price, 0);
  const unitExtras = additional.filter(option => option.perUnit).reduce((sum, option) => sum + option.price, 0);
  const line: EstimateLine = { id: service.id, title: service.title, tier: selection.tier, cost: pkg.price, formula: "Package + selected additional services", extras: additional.map(option => option.label), warnings: [] };
  if (pkg.price === null) return { ...line, cost: null, formula: "Custom quotation required; excluded from priced subtotal", warnings: ["Bespoke scope and all requirements need a quotation."] };
  let amount = pkg.price + fixedExtras;
  if (service.id === "food-catering") {
    const meals = [...new Set((choices.meals ?? "lunch").split(","))].filter(value => ["breakfast", "lunch", "dinner"].includes(value)).length;
    const plate = Math.round(pkg.price * factor(cateringChoices.diet, choices.diet) * factor(cateringChoices.cuisine, choices.cuisine) * factor(cateringChoices.serving, choices.serving) + unitExtras);
    amount = plate * plan.event.guests * meals;
    line.formula = `${money(plate)} / plate × ${plan.event.guests} guests × ${meals} meal service${meals === 1 ? "" : "s"}`;
    if (!plan.event.guests) line.warnings.push("Add a guest count to estimate catering.");
    if (!meals) line.warnings.push("Choose at least one meal service.");
  } else if (service.id === "return-gifts") {
    const quantity = numberChoice(choices.quantity, plan.event.guests);
    amount = (pkg.price + unitExtras) * quantity;
    line.formula = `${money(pkg.price + unitExtras)} / gift × ${quantity} gifts`;
    if (!quantity) line.warnings.push("Add a gift quantity or guest count.");
  } else if (service.id === "stage-decoration") {
    const theme = decorationThemes.find(theme => theme.id === choices.theme)?.factor || 1;
    const stage = estimateRules.stageFactors[choices.stage as keyof typeof estimateRules.stageFactors] || 1;
    const flowers = estimateRules.flowerFactors[choices.flowers as keyof typeof estimateRules.flowerFactors] || 1;
    amount = Math.round(pkg.price * theme * stage * flowers) + fixedExtras;
    line.formula = `${money(pkg.price)} × theme ${theme} × stage ${stage} × flowers ${flowers}, plus extras`;
  } else if (service.id === "entertainment-music") {
    const duration = numberChoice(choices.hours, 2, 12);
    amount = Math.round((pkg.price + fixedExtras) * duration / 2);
    line.formula = `Package and extras × ${duration} hours / 2 base hours`;
    if (!duration) line.warnings.push("Select a performance duration.");
  } else if (service.id === "guest-hospitality") {
    const rooms = numberChoice(choices.rooms, 0, 1000);
    const nights = numberChoice(choices.nights, 1, 30);
    amount += rooms * nights * estimateRules.roomNight;
    line.formula = `Coordination + extras + ${rooms} rooms × ${nights} nights × ${money(estimateRules.roomNight)} allowance`;
  } else if (service.id === "bridal-makeup-styling") {
    const includedLooks = ["Essential", "Signature", "Luxury"].indexOf(selection.tier) + 1;
    const looks = numberChoice(choices.looks, includedLooks, 10);
    amount += Math.max(0, looks - includedLooks) * estimateRules.extraLook;
    line.formula = `Package + extras + ${Math.max(0, looks - includedLooks)} additional looks × ${money(estimateRules.extraLook)}`;
  } else if (service.id === "venue-capacity") {
    const venue = sampleVenues.find(venue => venue.id === choices.venue);
    amount += venue?.rental || 0;
    line.formula = venue ? `Coordination fee + extras + ${money(venue.rental)} illustrative venue rental` : "Coordination fee and extras only; venue rental not selected";
    if (venue && venue.capacity < plan.event.guests) line.warnings.push("The sample venue capacity is below your guest count.");
    if (!venue) line.warnings.push("Actual venue rental still needs to be added.");
  }
  line.cost = amount;
  return line;
}
export function estimatePlan(plan: EventPlan) {
  const lines = planningServices.flatMap(service => plan.selections[service.id] ? [serviceEstimate(service, plan.selections[service.id], plan)] : []);
  const subtotal = lines.reduce((sum, line) => sum + (line.cost || 0), 0);
  // A catalogue reference is independent of pricing tiers and remains unpriced.
  const unpriced = lines.filter(line => line.cost === null).length + (plan.decorationDesign ? 1 : 0);
  const warnings = lines.flatMap(line => line.warnings);
  const selectedServiceCount = new Set([...lines.map(line => line.id), ...(plan.decorationDesign ? ["stage-decoration"] : [])]).size;
  return { lines, subtotal, unpriced, warnings, selectedServiceCount, remaining: plan.event.budget - subtotal, complete: lines.length > 0 && unpriced === 0 && warnings.length === 0 };
}

export function decorationProposalLines(selection: DecorationDesignSelection | null | undefined) {
  if (!selection) return [];
  return [
    `Decoration design #${selection.number} — ${selection.name}`,
    `Category: ${decorationCategoryTitle(selection.category)}`,
    "Reference design / sample concept from the original catalogue.",
    "Request a Personalized Quote. No catalogue price or association with a package tier is confirmed.",
    ...decorationPreferenceFields.flatMap(field => selection.preferences[field.key] ? [`  ${field.label}: ${selection.preferences[field.key]}`] : []),
    ...(selection.requirements ? [`  Additional decoration requirements: ${selection.requirements}`] : []), "",
  ];
}

export function recommendations(plan: EventPlan) {
  const requested = planningServices.filter(service => !plan.skipped.includes(service.id) && (plan.selections[service.id] || ["food-catering", "stage-decoration", "photography-videography", "complete-event-management"].includes(service.id)));
  const base: EventPlan = { ...plan, selections: {} };
  const proposed: Record<string, Selection> = {};
  const omitted: string[] = [];
  let total = 0;
  for (const service of requested) {
    const current = plan.selections[service.id];
    const selection = { ...newSelection(), choices: current?.choices || {}, notes: current?.notes || "" };
    const line = serviceEstimate(service, selection, base);
    if (line.warnings.length || !plan.event.budget || total + (line.cost || 0) > plan.event.budget) { omitted.push(service.title); continue; }
    proposed[service.id] = selection;
    total += line.cost || 0;
  }
  const estimate = estimatePlan(plan);
  const upgrades = planningServices.flatMap(service => {
    const selection = plan.selections[service.id];
    if (!selection || !["Essential", "Signature"].includes(selection.tier)) return [];
    const tier = selection.tier === "Essential" ? "Signature" : "Luxury";
    const current = serviceEstimate(service, selection, plan).cost || 0;
    const upgraded = serviceEstimate(service, { ...selection, tier }, plan).cost;
    const delta = (upgraded || 0) - current;
    return delta > 0 && delta <= estimate.remaining ? [{ id: service.id, title: service.title, tier, delta }] : [];
  });
  return { proposed, total, omitted, upgrades };
}

export function proposalText(plan: EventPlan) {
  const estimate = estimatePlan(plan);
  return ["NYRA EVENT MANAGEMENT CENTER", "Personal event planning proposal — indicative estimate", "", `Event: ${plan.event.type || "To be decided"}`, `Date: ${plan.event.date || "Still deciding"}`, `Location: ${plan.event.location || "Still deciding"}`, `Guests: ${plan.event.guests || "To be confirmed"}`, `Overall budget: ${plan.event.budget ? money(plan.event.budget) : "To be confirmed"}`, "", ...estimate.lines.flatMap(line => {
    const selection = plan.selections[line.id];
    return [ `${line.title} — ${line.tier}: ${line.cost === null ? "Custom quotation" : money(line.cost)}`, line.formula, ...Object.entries(selection.choices).filter(([, value]) => value).map(([key, value]) => `  ${key}: ${value}`), ...(line.extras.length ? [`  Additional: ${line.extras.join(", ")}`] : []), ...(selection.notes ? [`  Requirements: ${selection.notes}`] : []), ...line.warnings.map(warning => `  Pending: ${warning}`), "" ];
  }), ...decorationProposalLines(plan.decorationDesign), `Priced subtotal: ${money(estimate.subtotal)}`, ...(estimate.unpriced ? [`${estimate.unpriced} unpriced selection(s) excluded; quotation required.`] : []), ...(plan.inspirations.length ? [`Saved inspiration: ${plan.inspirations.join(", ")}`] : []), "Prices are demonstration estimates, subject to final confirmation. Taxes, travel, vendor availability and services not selected are excluded. This does not reserve a date or confirm a booking."].join("\n");
}

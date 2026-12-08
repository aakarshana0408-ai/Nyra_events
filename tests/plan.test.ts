import { test } from "node:test";
import assert from "node:assert/strict";
import { planningServices } from "../src/content/planning";
import { emptyPlan, estimatePlan, newSelection, planSchema, proposalText, recommendations } from "../src/lib/plan";

test("fixed photography price and included extras are never counted twice", () => {
  const plan = emptyPlan();
  plan.selections["photography-videography"] = { ...newSelection("Signature"), extras: ["album", "drone", "drone"] };
  assert.equal(estimatePlan(plan).subtotal, 43000);
});
test("catering scales with guests, meals, dietary/cuisine factors and paid extras", () => {
  const plan = emptyPlan(); plan.event.guests = 100;
  plan.selections["food-catering"] = { ...newSelection(), choices: { diet: "mixed", cuisine: "north-indian", serving: "banana-leaf", meals: "lunch,dinner,lunch" }, extras: ["mains", "welcome"] };
  const plate = Math.round(350 * 1.15 * 1.05 * 1.05 + 35);
  assert.equal(estimatePlan(plan).subtotal, plate * 100 * 2);
  plan.event.guests = 200;
  assert.equal(estimatePlan(plan).subtotal, plate * 200 * 2);
  plan.selections["food-catering"].choices.meals = "";
  assert.equal(estimatePlan(plan).subtotal, 0);
  assert.match(estimatePlan(plan).warnings.join(" "), /meal service/);
});
test("decoration estimates combine theme, dimensions, flowers and extras", () => {
  const plan = emptyPlan();
  plan.selections["stage-decoration"] = { ...newSelection("Signature"), choices: { theme: "royal", stage: "classic", flowers: "mixed" }, extras: ["entrance", "booth"] };
  assert.equal(estimatePlan(plan).subtotal, Math.round(60000 * 1.4 * 1.25 * 1.15) + 8000);
});
test("venue rental, accommodation and gifts have transparent independent units", () => {
  const plan = emptyPlan(); plan.event.guests = 100;
  plan.selections["venue-capacity"] = { ...newSelection(), choices: { venue: "sample-venue-1" } };
  plan.selections["guest-hospitality"] = { ...newSelection(), choices: { rooms: "5", nights: "2" } };
  plan.selections["return-gifts"] = { ...newSelection(), choices: { quantity: "80" }, extras: ["tag"] };
  assert.equal(estimatePlan(plan).subtotal, 5000 + 40000 + 8000 + 5 * 2 * 3000 + 80 * 175);
});
test("entertainment duration, styling looks and removal update exact total", () => {
  const plan = emptyPlan();
  plan.selections["entertainment-music"] = { ...newSelection(), choices: { hours: "4" }, extras: ["host"] };
  plan.selections["bridal-makeup-styling"] = { ...newSelection(), choices: { looks: "3" } };
  assert.equal(estimatePlan(plan).subtotal, (12000 + 8000) * 2 + 8000 + 2 * 5000);
  delete plan.selections["entertainment-music"];
  assert.equal(estimatePlan(plan).subtotal, 18000);
});
test("Bespoke stays unpriced and cannot masquerade as a complete estimate", () => {
  const plan = emptyPlan(); plan.selections["photography-videography"] = newSelection("Bespoke");
  const estimate = estimatePlan(plan);
  assert.equal(estimate.unpriced, 1); assert.equal(estimate.complete, false);
  assert.equal(estimate.lines[0].cost, null);
  assert.match(proposalText(plan), /Custom quotation/);
  assert.match(proposalText(plan), /excluded/);
});
test("plan parser rejects unknown catalogue IDs, invalid numeric choices and stale data", () => {
  assert.equal(planSchema.safeParse({ ...emptyPlan(), version: 2 }).success, false);
  const plan = emptyPlan();
  plan.selections.fake = newSelection(); assert.equal(planSchema.safeParse(plan).success, false); delete plan.selections.fake;
  plan.selections["food-catering"] = { ...newSelection(), choices: { diet: "fictional" } };
  assert.equal(planSchema.safeParse(plan).success, false);
  plan.selections = { "guest-hospitality": { ...newSelection(), choices: { rooms: "-10", nights: "999" } } };
  assert.equal(planSchema.safeParse(plan).success, false);
  plan.selections = { "stage-decoration": { ...newSelection(), extras: ["not-real"] } };
  assert.equal(planSchema.safeParse(plan).success, false);
});
test("recommendations never exceed a budget, skip excluded services and disclose omissions", () => {
  const plan = emptyPlan(); plan.event.guests = 100; plan.event.budget = 70000;
  plan.skipped = ["photography-videography"];
  const result = recommendations(plan);
  assert.ok(result.total <= plan.event.budget);
  assert.ok(!result.proposed["photography-videography"]);
  assert.ok(result.omitted.length > 0);
  const proposedPlan = { ...plan, selections: result.proposed };
  assert.equal(result.total, estimatePlan(proposedPlan).subtotal);
  for (const selection of Object.values(result.proposed)) { assert.equal(selection.tier, "Essential"); assert.equal(selection.extras.length, 0); }
});
test("every configured tier has an estimate and the proposal carries custom requirements", () => {
  const plan = emptyPlan(); plan.event.guests = 100;
  for (const service of planningServices) plan.selections[service.id] = { ...newSelection(), notes: "Please discuss accessibility." };
  const estimate = estimatePlan(plan);
  assert.equal(estimate.lines.length, 11); assert.ok(Number.isFinite(estimate.subtotal));
  assert.match(proposalText(plan), /Please discuss accessibility/);
  assert.match(proposalText(plan), /Taxes, travel/);
});

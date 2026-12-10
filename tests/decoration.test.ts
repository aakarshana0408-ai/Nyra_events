import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { decorationCatalogue, decorationDesigns } from "../src/content/decoration";
import { emptyPlan, estimatePlan, newDecorationDesignSelection, newSelection, planSchema, proposalText } from "../src/lib/plan";
import { whatsappUrl } from "../src/lib/contact";

test("the original four-page PDF and all ten locally extracted images are included", () => {
  assert.equal(decorationDesigns.length, 10);
  assert.deepEqual(decorationDesigns.map(design => design.number), Array.from({ length: 10 }, (_, index) => String(index + 1).padStart(2, "0")));
  const pdf = readFileSync(`public${decorationCatalogue.pdf}`);
  assert.equal(createHash("sha256").update(pdf).digest("hex"), decorationCatalogue.sha256);
  for (const design of decorationDesigns) {
    const webp = readFileSync(`public${design.image.src}`);
    assert.equal(webp.subarray(8, 12).toString(), "WEBP");
    assert.ok(webp.length > 1000);
  }
});

test("catalogue selection is quote-only and never selects a pricing tier or changes package estimates", () => {
  const plan = emptyPlan();
  plan.decorationDesign = newDecorationDesignSelection(decorationDesigns[4]);
  assert.deepEqual(plan.selections, {});
  assert.equal(estimatePlan(plan).subtotal, 0);
  assert.equal(estimatePlan(plan).selectedServiceCount, 1);
  assert.equal(estimatePlan(plan).unpriced, 1);
  assert.equal(estimatePlan(plan).complete, false);
  plan.selections["stage-decoration"] = newSelection("Signature");
  assert.equal(estimatePlan(plan).subtotal, 60000);
  assert.equal(estimatePlan(plan).selectedServiceCount, 1);
  assert.equal(estimatePlan(plan).complete, false);
  plan.decorationDesign = null;
  assert.equal(estimatePlan(plan).subtotal, 60000);
  assert.equal(estimatePlan(plan).unpriced, 0);
});

test("existing saved drafts migrate without discarding selections and invalid design identities are rejected", () => {
  const { decorationDesign: _unused, ...oldPlan } = emptyPlan();
  oldPlan.selections["food-catering"] = newSelection();
  const migrated = planSchema.parse(oldPlan);
  assert.equal(migrated.decorationDesign, null);
  assert.equal(migrated.selections["food-catering"].tier, "Essential");
  const selection = newDecorationDesignSelection(decorationDesigns[0]);
  for (const field of ["id", "number", "name", "category", "image"] as const) {
    assert.equal(planSchema.safeParse({ ...emptyPlan(), decorationDesign: { ...selection, [field]: "unverified" } }).success, false, field);
  }
  assert.equal(planSchema.safeParse({ ...emptyPlan(), decorationDesign: { ...selection, requirements: "x".repeat(1501) } }).success, false);
});

test("design details and custom preferences persist through design changes and reach WhatsApp and proposals", () => {
  const plan = emptyPlan();
  let selection = newDecorationDesignSelection(decorationDesigns[4]);
  selection.preferences = { colourScheme: "Ivory and maroon", flowerMaterial: "Fresh flowers", floralSelection: "Jasmine", seatingStyle: "Carved wood", stageDimensions: "To be assessed at the venue", venueScale: "Intimate courtyard" };
  selection.requirements = "Keep the aisle wheelchair accessible.";
  selection = newDecorationDesignSelection(decorationDesigns[5], selection);
  plan.decorationDesign = selection;
  const restored = planSchema.parse(JSON.parse(JSON.stringify(plan)));
  assert.deepEqual(restored.decorationDesign, selection);
  const text = proposalText(restored);
  for (const detail of ["Decoration design #06", decorationDesigns[5].name, "Ivory and maroon", "Fresh flowers", "Jasmine", "Carved wood", "Intimate courtyard", selection.requirements]) assert.ok(text.includes(detail), detail);
  assert.match(text, /No catalogue price or association with a package tier is confirmed/);
  assert.ok(decodeURIComponent(whatsappUrl(restored)).includes("Decoration design #06"));
});

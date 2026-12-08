import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { planningServices } from "../../src/content/planning";

test("all service routes show four editorial tiers, and category navigation works", async ({ page }, testInfo) => {
  test.setTimeout(150000);
  for (const service of planningServices) {
    const response = await page.goto(`/services/${service.id}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText(service.title);
    await expect(page.locator(".package-brochure")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), service.id).toBe(true);
    await expect(page.locator(".package-brochure img")).toHaveCount(0);
    const cards = await page.locator(".package-brochure").evaluateAll(cards => cards.map(card => ({ top: Math.round(card.getBoundingClientRect().top), height: card.getBoundingClientRect().height, price: card.querySelector(".package-price")!.getBoundingClientRect().top, button: card.querySelector("button")!.getBoundingClientRect().top })));
    for (const top of new Set(cards.map(card => card.top))) {
      const row = cards.filter(card => card.top === top);
      for (const key of ["height", "price", "button"] as const) expect(Math.max(...row.map(card => card[key])) - Math.min(...row.map(card => card[key])), `${service.id} ${key} aligns`).toBeLessThan(2);
    }
  }
  await page.goto("/");
  await expect(page.locator(".directory-card")).toHaveCount(11);
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator(".mobile-services-menu summary").click();
    await page.locator(".mobile-services-menu").getByRole("link", { name: "Food and Catering", exact: true }).click();
  } else {
    await page.locator(".services-menu > summary").click();
    await page.locator(".services-dropdown").getByRole("link", { name: "Food and Catering", exact: true }).click();
  }
  await expect(page).toHaveURL(/\/services\/food-catering$/);
  await page.screenshot({ path: `test-results/catering-${testInfo.project.name}.png`, fullPage: true });
});

test("catering cost updates exactly, persists, reaches enquiry and can be removed", async ({ page }) => {
  await page.goto("/services/food-catering");
  await page.getByRole("button", { name: "Select Package: Essential for Food and Catering", exact: true }).click();
  const editor = page.locator(".package-editor");
  await editor.getByLabel("Estimated guest count", { exact: true }).fill("100");
  await expect(editor.locator(".editor-estimate")).toContainText("35,000");
  await editor.getByRole("checkbox", { name: /Welcome drinks/ }).check();
  await expect(editor.locator(".editor-estimate")).toContainText("38,500");
  await editor.getByRole("checkbox", { name: "Dinner", exact: true }).check();
  await expect(editor.locator(".editor-estimate")).toContainText("77,000");
  await page.reload();
  await expect(page.locator(".package-editor .editor-estimate")).toContainText("77,000");
  await page.locator(".package-editor").getByLabel("Custom requirements for Food and Catering").fill("Please include a seasonal dessert.");
  await page.goto("/my-event");
  await expect(page.locator(".review-lines")).toContainText("Please include a seasonal dessert.");
  await expect(page.locator(".review-total")).toContainText("77,000");
  await page.getByRole("link", { name: "Request a personalized quotation", exact: true }).click();
  await expect(page.locator(".enquiry-plan")).toContainText("77,000");
  await expect(page.getByRole("checkbox", { name: "Include my saved event plan with this enquiry" })).toBeChecked();
  await page.goto("/my-event");
  await page.getByRole("button", { name: "Remove Food and Catering", exact: true }).click();
  await expect(page.locator(".review-lines")).toHaveCount(0);
  await expect(page.locator(".sticky-plan h2")).toContainText("0");
});

test("decoration themes, galleries, customisations and mood board are saved", async ({ page }, testInfo) => {
  await page.goto("/services/stage-decoration");
  await page.getByRole("button", { name: "Pastel garden", exact: true }).click();
  await expect(page.locator(".theme-gallery img")).toHaveCount(2);
  await page.getByRole("button", { name: "Save inspiration: Pastel garden", exact: true }).click();
  await page.getByRole("button", { name: "Select Package: Signature for Stage and Event Decoration", exact: true }).click();
  await page.locator(".package-editor").getByLabel("Colour palette", { exact: true }).fill("Ivory and sage");
  await expect(page.locator(".package-editor .editor-estimate")).toContainText("66,000");
  await page.goto("/my-event");
  await expect(page.locator(".mood-board")).toContainText("Pastel garden");
  await expect(page.locator(".review-lines")).toContainText("Ivory and sage");
  await page.screenshot({ path: `test-results/dashboard-${testInfo.project.name}.png`, fullPage: true });
  await page.reload();
  await expect(page.locator(".mood-board")).toContainText("Pastel garden");
});

test("venue filtering and sample selection are honest and budgeted", async ({ page }) => {
  await page.goto("/services/venue-capacity");
  await expect(page.locator(".venue-card")).toHaveCount(8);
  await page.getByLabel("Filter by location").fill("Chennai");
  await expect(page.locator(".venue-card")).toHaveCount(2);
  await page.getByLabel("Maximum rental budget (INR)").fill("50000");
  await expect(page.locator(".venue-card")).toHaveCount(1);
  await expect(page.locator(".venue-card")).toContainText("Sample listing");
  await page.locator(".venue-card").getByRole("button", { name: /Select for enquiry/ }).click();
  await page.goto("/my-event");
  await expect(page.locator(".review-total")).toContainText("45,000");
  await page.goto("/services/venue-capacity");
  await page.getByLabel("Guest capacity", { exact: true }).selectOption("grand");
  await expect(page.locator(".venue-card")).toHaveCount(1);
  await page.getByLabel("Indoor or outdoor", { exact: true }).selectOption("outdoor");
  await expect(page.locator(".venue-card")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear venue filters" }).click();
  await expect(page.locator(".venue-card")).toHaveCount(8);
});

test("wizard, recommendation rules, PDF and WhatsApp sharing work", async ({ page }, testInfo) => {
  await page.goto("/curate-your-event");
  await page.getByRole("button", { name: "Weddings & Engagements", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Event date", { exact: true }).fill("2027-12-08");
  await page.getByLabel("City or preferred location").fill("Chennai");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Estimated guest count", { exact: true }).fill("100");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByLabel("Overall event budget (INR)").fill("150000");
  await expect(page.locator(".suggested-combination")).toBeVisible();
  await page.getByRole("button", { name: "Use this combination" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Skip this category" }).click();
  await expect(page.locator("#planner-step-title")).toHaveText("Catering preferences");
  await page.goto("/my-event");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download proposal as PDF" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("NYRA-Event-Management-Center-Proposal.pdf");
  const path = testInfo.outputPath("proposal.pdf"); await download.saveAs(path);
  const data = await readFile(path); expect(data.subarray(0, 5).toString()).toBe("%PDF-"); expect(data.length).toBeGreaterThan(5000);
  await page.getByRole("button", { name: "Share through WhatsApp", exact: true }).click();
  const share = page.getByRole("link", { name: "Continue to WhatsApp" });
  const href = await share.getAttribute("href");
  expect(href).toContain("https://wa.me/?text="); expect(decodeURIComponent(href!)).toContain("Chennai");
  await page.getByRole("button", { name: "Cancel sharing" }).click();
  await expect(share).toHaveCount(0);
});

test("Nyra Invites has a working interactive demo and simulated RSVP is explicit", async ({ page }, testInfo) => {
  await page.goto("/nyra-invites");
  await expect(page).toHaveURL(/\/services\/digital-invitations/);
  await page.getByLabel("Demo invitation type").selectOption("Birthday");
  await page.getByLabel("Demo title or names").fill("A beautiful birthday");
  await expect(page.locator(".invite-preview h3")).toHaveText("A beautiful birthday");
  await page.getByRole("button", { name: "Preview animated invitation", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause animation preview" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".invite-qr img")).toBeVisible();
  await expect(page.locator(".invite-qr img")).toHaveJSProperty("complete", true);
  await page.getByLabel("Try the RSVP preview").fill("Preview Guest");
  await page.getByLabel("Demo RSVP response").selectOption("Joyfully attending");
  await page.getByRole("button", { name: "Preview RSVP response", exact: true }).click();
  await expect(page.locator(".invitation-demo [role=status]")).toContainText("nothing was sent");
  await page.screenshot({ path: `test-results/invites-${testInfo.project.name}.png`, fullPage: true });
});

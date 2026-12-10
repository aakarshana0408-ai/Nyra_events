import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { decorationCatalogue, decorationDesigns } from "../../src/content/decoration";

test("all original designs, category filters, previews and the unchanged PDF work", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Explore Decoration Catalogue", exact: true }).click();
  await expect(page.locator("h1")).toHaveText(decorationCatalogue.title);
  await page.getByRole("link", { name: "Explore Designs", exact: true }).click();
  await expect(page).toHaveURL(/#decoration-designs$/);
  await expect(page.locator(".decoration-design-card")).toHaveCount(10);
  for (const [label, numbers] of [["Contemporary & Floral", ["01", "02", "03", "04"]], ["South Indian Heritage", ["05", "06"]], ["Grand Royal & Temple", ["07", "08", "09", "10"]]] as const) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.locator(".decoration-design-card")).toHaveCount(numbers.length);
    expect(await page.locator(".decoration-design-card").evaluateAll(cards => cards.map(card => card.getAttribute("data-design")))).toEqual([...numbers]);
  }
  await page.getByRole("button", { name: "All Designs", exact: true }).click();
  for (const design of decorationDesigns) {
    const card = page.locator(`[data-design="${design.number}"]`);
    await expect(card).toContainText(design.keyElements);
    await expect(card).toContainText(design.bestFor);
    await card.getByRole("button", { name: `View Design #${design.number}: ${design.name}`, exact: true }).click();
    const preview = page.getByRole("dialog");
    await expect(preview.getByRole("heading", { name: design.name, exact: true })).toBeVisible();
    await expect(preview).toContainText(design.style);
    const photo = preview.locator("img");
    await expect(photo).toHaveJSProperty("complete", true);
    expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    if (design.number === "01") {
      const width = (await photo.boundingBox())!.width;
      await preview.getByRole("button", { name: "Zoom in", exact: true }).click();
      expect((await photo.boundingBox())!.width).toBeGreaterThan(width);
      await expect(preview.getByRole("button", { name: "Zoom out", exact: true })).toHaveAttribute("aria-pressed", "true");
    }
    await page.keyboard.press("Escape");
    await expect(preview).toHaveCount(0);
    await expect(card.getByRole("button", { name: `View Design #${design.number}: ${design.name}`, exact: true })).toBeFocused();
  }
  await page.locator('[data-design="03"] .decoration-design-image').click();
  await page.getByRole("button", { name: "Close design preview" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const downloads = page.getByRole("link", { name: "Download Decoration Catalogue", exact: true });
  await expect(downloads).toHaveCount(2);
  for (const link of await downloads.all()) await expect(link).toHaveAttribute("download", decorationCatalogue.filename);
  const downloadPromise = page.waitForEvent("download");
  await downloads.first().click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(decorationCatalogue.filename);
  const downloaded = testInfo.outputPath(decorationCatalogue.filename);
  await download.saveAs(downloaded);
  expect(createHash("sha256").update(await readFile(downloaded)).digest("hex")).toBe(decorationCatalogue.sha256);
  const response = await page.request.get(decorationCatalogue.pdf);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  await expect(page.getByRole("link", { name: /View PDF/ }).first()).toHaveAttribute("target", "_blank");
  await expect(page.locator(".package-brochure img")).toHaveCount(0);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Decoration fits ${width}px`).toBe(true);
    const columns = await page.locator(".decoration-design-grid").first().evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(width <= 700 ? 1 : width <= 1100 ? 2 : 3);
  }
  const viewport = testInfo.project.name === "mobile" ? { width: 390, height: 844 } : { width: 1440, height: 1000 };
  await page.setViewportSize(viewport);
  for (const img of await page.locator(".decoration-design-image img").all()) { await img.scrollIntoViewIfNeeded(); await expect(img).toHaveJSProperty("complete", true); }
  await page.screenshot({ path: `test-results/decoration-catalogue-${testInfo.project.name}.png`, fullPage: true });
});

test("design selection, free-form customization, dashboard, WhatsApp and proposal preserve package estimates", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services/food-catering");
  await page.getByRole("button", { name: "Select Package: Essential for Food and Catering", exact: true }).click();
  await page.locator(".package-editor").getByLabel("Estimated guest count", { exact: true }).fill("100");
  await page.goto("/services/stage-decoration");
  const design = decorationDesigns[4];
  await page.getByRole("button", { name: `Select This Design: #05 — ${design.name}`, exact: true }).click();
  const custom = page.locator("#decoration-customization");
  await custom.getByLabel("Colour scheme", { exact: true }).fill("Ivory and maroon");
  await custom.getByLabel("Fresh or premium artificial flowers", { exact: true }).selectOption("Fresh flowers");
  await custom.getByLabel("Floral selection", { exact: true }).fill("Jasmine and lotus buds");
  await custom.getByLabel("Seating style", { exact: true }).fill("Carved wood sofa");
  await custom.getByLabel("Stage dimensions", { exact: true }).fill("Assess at our venue");
  await custom.getByLabel("Venue scale", { exact: true }).fill("An intimate courtyard");
  await custom.getByLabel("Additional decoration requirements", { exact: true }).fill("Keep an accessible aisle.");
  await page.reload();
  await expect(custom.getByLabel("Colour scheme", { exact: true })).toHaveValue("Ivory and maroon");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("nyra-event-plan-v1")!));
  expect(stored.decorationDesign.number).toBe("05");
  expect(stored.decorationDesign.name).toBe(design.name);
  expect(stored.decorationDesign.image).toBe(design.image.src);
  expect(stored.selections["stage-decoration"]).toBeUndefined();
  expect(stored.selections["food-catering"].tier).toBe("Essential");
  await expect(page.locator(".service-budget-footer .sticky-plan h2")).toContainText("35,000");
  await page.goto("/my-event");
  const saved = page.locator("#saved-decoration-design");
  await expect(saved).toContainText(design.name);
  await expect(saved.locator("img")).toHaveCount(1);
  await expect(saved.getByLabel("Additional decoration requirements", { exact: true })).toHaveValue("Keep an accessible aisle.");
  await expect(page.locator(".review-total")).toContainText("35,000");
  await page.getByRole("button", { name: "Share through WhatsApp", exact: true }).click();
  const shareUrl = await page.getByRole("link", { name: "Continue to WhatsApp", exact: true }).getAttribute("href");
  expect(decodeURIComponent(shareUrl!)).toContain(`Decoration design #05 — ${design.name}`);
  expect(decodeURIComponent(shareUrl!)).toContain("Keep an accessible aisle.");
  await page.getByRole("button", { name: "Cancel sharing", exact: true }).click();
  const businessUrl = await page.getByRole("link", { name: "Enquire with Nyra on WhatsApp", exact: true }).getAttribute("href");
  expect(decodeURIComponent(businessUrl!)).toContain(design.name);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download proposal as PDF", exact: true }).click();
  const proposal = await downloadPromise;
  expect(proposal.suggestedFilename()).toBe("NYRA-Event-Management-Center-Proposal.pdf");
  await proposal.saveAs(testInfo.outputPath("proposal-with-decoration.pdf"));
  await saved.getByRole("link", { name: "Request a Personalized Quote", exact: true }).click();
  await expect(page.locator(".enquiry-plan")).toContainText(`Decoration design #05: ${design.name}`);
  await expect(page.getByRole("checkbox", { name: "Include my saved event plan with this enquiry", exact: true })).toBeChecked();
  await page.goto("/curate-your-event");
  await page.getByRole("navigation", { name: "Event planning steps" }).getByRole("button", { name: /Decoration theme/ }).click();
  await expect(page.locator("#decoration-customization").getByLabel("Floral selection", { exact: true })).toHaveValue("Jasmine and lotus buds");
  await page.getByRole("button", { name: "Skip this category", exact: true }).click();
  const skipped = await page.evaluate(() => JSON.parse(localStorage.getItem("nyra-event-plan-v1")!));
  expect(skipped.decorationDesign).toBeNull();
  expect(skipped.selections["food-catering"].tier).toBe("Essential");
});

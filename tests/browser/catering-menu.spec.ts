import { test, expect, type Locator, type Page } from "@playwright/test";
import { cateringCatalogue } from "../../src/content/catering";

async function openCatalogue(page: Page, link: Locator) {
  await expect(link).toHaveAttribute("href", cateringCatalogue.url);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  const originalUrl = page.url();
  const storedPlan = await page.evaluate(() => localStorage.getItem("nyra-event-plan-v1"));
  const popupPromise = page.waitForEvent("popup");
  await link.click();
  const popup = await popupPromise;
  await popup.waitForLoadState("domcontentloaded");
  expect(popup.url()).toBe(cateringCatalogue.url);
  expect(await popup.evaluate(() => window.opener === null)).toBe(true);
  await popup.close();
  expect(page.url()).toBe(originalUrl);
  expect(await page.evaluate(() => localStorage.getItem("nyra-event-plan-v1"))).toBe(storedPlan);
}

test("catalogue links open a secure new tab and preserve the complete event plan", async ({ page, context }, testInfo) => {
  // Keep regression tests deterministic; the live destination is checked separately.
  await context.route(`${cateringCatalogue.url}**`, route => route.fulfill({ contentType: "text/html", body: "<!doctype html><title>NYRA Catering Catalogue</title>" }));
  await page.goto("/curate-your-event");
  await page.getByRole("button", { name: "Weddings & Engagements", exact: true }).click();
  const steps = page.getByRole("navigation", { name: "Event planning steps" });
  await steps.getByRole("button", { name: /Date and location/ }).click();
  await page.getByLabel("Event date", { exact: true }).fill("2027-12-08");
  await page.getByLabel("City or preferred location").fill("Chennai");
  await steps.getByRole("button", { name: /Catering preferences/ }).click();
  const browse = page.getByRole("link", { name: /Browse Our Menu/ });
  await expect(browse).toBeVisible();
  await expect(browse).toHaveCount(1);
  await openCatalogue(page, browse);

  await page.getByRole("button", { name: "Select Package: Essential for Food and Catering", exact: true }).click();
  const editor = page.locator(".package-editor");
  await editor.getByLabel("Estimated guest count", { exact: true }).fill("100");
  await editor.getByLabel("Dietary preference").selectOption("non-vegetarian");
  await editor.getByRole("checkbox", { name: /Welcome drinks/ }).check();
  await editor.getByRole("checkbox", { name: "Dinner", exact: true }).check();
  await editor.getByLabel("Custom requirements for Food and Catering").fill("A seasonal dessert, please.");
  // Existing estimates round the plate allowance before multiplying by guests and meals.
  await expect(editor.locator(".editor-estimate")).toContainText("94,600");
  const estimate = (await editor.locator(".editor-estimate").textContent())!;
  await expect(browse).toHaveCount(1);
  expect(await browse.evaluate(link => !!(link.compareDocumentPosition(document.querySelector('.package-editor select')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await openCatalogue(page, browse);
  await expect(editor.locator(".editor-estimate")).toHaveText(estimate);
  await page.screenshot({ path: `test-results/catering-builder-${testInfo.project.name}.png`, fullPage: true });
  const savedPlan = await page.evaluate(() => localStorage.getItem("nyra-event-plan-v1"));

  await page.goto("/");
  const card = page.locator(".directory-entry").filter({ hasText: "Food and Catering" });
  await expect(card.locator(".directory-card")).toHaveAttribute("href", "/services/food-catering");
  await expect(card.locator("img")).toHaveCount(1);
  await openCatalogue(page, card.getByRole("link", { name: /View Menu Catalogue/ }));
  await card.screenshot({ path: `test-results/catering-card-${testInfo.project.name}.png` });
  await card.locator(".directory-card").click();
  await expect(page).toHaveURL(/\/services\/food-catering$/);
  const feature = page.getByRole("region", { name: "Explore Our Menu" });
  await expect(feature.getByRole("heading", { name: "Explore Our Menu" })).toBeVisible();
  await expect(feature.locator("img")).toHaveJSProperty("complete", true);
  expect(await feature.locator("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(await feature.evaluate(section => section === section.parentElement?.firstElementChild)).toBe(true);
  expect(await feature.evaluate(section => !!(section.compareDocumentPosition(document.querySelector('.package-collection')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(page.locator(".package-brochure")).toHaveCount(4);
  await expect(page.locator(".package-brochure img, iframe")).toHaveCount(0);
  await openCatalogue(page, feature.getByRole("link", { name: /View Interactive Menu/ }));
  await feature.screenshot({ path: `test-results/catering-menu-${testInfo.project.name}.png` });
  await page.reload();
  await expect(page.locator(".package-editor .editor-estimate")).toHaveText(estimate);
  expect(await page.evaluate(() => localStorage.getItem("nyra-event-plan-v1"))).toBe(savedPlan);
  await expect(page.locator(".package-editor").getByLabel("Dietary preference")).toHaveValue("non-vegetarian");
  await expect(page.locator(".package-editor").getByLabel("Custom requirements for Food and Catering")).toHaveValue("A seasonal dessert, please.");
  for (const width of testInfo.project.name === "mobile" ? [320, 390, 768] : [1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Catering fits ${width}px`).toBe(true);
  }
});

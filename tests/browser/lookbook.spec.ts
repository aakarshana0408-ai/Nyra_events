import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { eventStyles } from "../../src/content/event-styles";

test("homepage opens the lookbook and all three styles hand off to the form", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".services-section").evaluate(el => el.nextElementSibling?.classList.contains("design-feature"))).toBe(true);
  await page.getByRole("link", { name: "Explore Event Styles", exact: true }).click();
  await expect(page).toHaveURL(/\/design-your-event$/);
  await expect(page).toHaveTitle("Design Your Event | NYRA EVENT MANAGEMENT CENTER");

  for (const style of eventStyles) {
    const chooser = page.getByRole("group", { name: "Choose an event style" });
    const choice = chooser.getByRole("button", { name: style.title, exact: true });
    await choice.click();
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await expect(chooser.locator('[aria-pressed="true"]')).toHaveCount(1);
    const selected = page.locator("#selected-event-style");
    await expect(selected.getByRole("heading", { level: 2 })).toHaveText(style.title);
    await expect(selected.locator(".palette-swatch")).toHaveCount(4);
    for (const detail of ["Décor", "Lighting", "Table settings"]) await expect(selected.getByRole("heading", { name: detail, exact: true })).toBeVisible();
    await expect(selected.locator("figcaption")).toHaveText("Concept inspiration");
    const image = selected.locator(".style-hero img");
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    if (testInfo.project.name === "mobile") {
      await page.setViewportSize({ width: 320, height: 800 });
      expect(await page.locator(".style-palette li").evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth + 1)), `${style.title} palette labels fit a narrow phone`).toBe(true);
      await page.setViewportSize({ width: 390, height: 664 });
    }
    await selected.getByRole("link", { name: "Enquire About This Style" }).click();
    await expect(page).toHaveURL(/\/contact\?/);
    await expect(page.getByRole("combobox", { name: "Event style", exact: false })).toHaveValue(style.id);
    await expect(page.locator(".selected-concept-preview")).toContainText(style.title);
    await expect(page.getByLabel("Event type", { exact: false })).toHaveValue(style.eventType);
    await page.getByRole("combobox", { name: "Event style", exact: false }).selectOption(eventStyles.find(other => other.id !== style.id)!.id);
    await expect(page.getByRole("combobox", { name: "Event style", exact: false })).not.toHaveValue(style.id);
    await page.getByRole("button", { name: "Remove style" }).click();
    await expect(page.getByRole("combobox", { name: "Event style", exact: false })).toHaveValue("");
    await expect(page.getByRole("combobox", { name: "Event style", exact: false })).toBeFocused();
    await expect(page.locator(".selected-concept-preview")).toHaveCount(0);
    await page.goto("/design-your-event");
  }
  for (const image of await page.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: `test-results/lookbook-${testInfo.project.name}.png`, fullPage: true });
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `Lookbook fits ${width}px`).toBe(true);
  }
});

async function fillEnquiry(page: Page) {
  await page.getByLabel("Full name", { exact: false }).fill("Lookbook Preview");
  await page.getByLabel("Mobile number").fill("+91 90000 00000");
  await page.getByLabel("Email address").fill("lookbook@example.com");
  await page.getByLabel("Additional requirements").fill("A local preview enquiry to test the chosen event style.");
  await page.getByLabel(/I agree that/).check();
  await page.waitForTimeout(2100); // Honour the real server's basic bot check.
}

async function submitAndCheck(page: Page, concept: string) {
  const request = page.waitForRequest(req => req.url().endsWith("/api/enquiry") && req.method() === "POST");
  const response = page.waitForResponse("**/api/enquiry");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  expect((await request).postDataJSON().concept).toBe(concept);
  expect((await response).status()).toBe(503);
  await expect(page.locator('.form-status[role="alert"]')).toContainText("has not been sent");
}

test("changed and removed styles submit correctly, and direct contact stays optional", async ({ page }, testInfo) => {
  // Isolate this test's actual API attempts from the suite's other rate-limited enquiries.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `lookbook-${testInfo.project.name}-${randomUUID()}` });
  await page.goto("/contact?concept=south-indian-heritage-wedding&event=weddings");
  await fillEnquiry(page);
  await page.getByRole("combobox", { name: "Event style", exact: false }).selectOption("modern-corporate-evening");
  await submitAndCheck(page, "modern-corporate-evening");
  await page.getByRole("button", { name: "Remove style" }).click();
  await submitAndCheck(page, "");

  await page.goto("/contact");
  await expect(page.getByRole("combobox", { name: "Event style", exact: false })).toHaveValue("");
  await expect(page.locator(".selected-concept-preview")).toHaveCount(0);
  await fillEnquiry(page);
  await page.getByLabel("Event type", { exact: false }).selectOption("private");
  await submitAndCheck(page, "");
  for (const query of ["concept=unknown", "concept=garden-celebration&concept=modern-corporate-evening"]) {
    await page.goto(`/contact?${query}`);
    await expect(page.getByRole("combobox", { name: "Event style", exact: false })).toHaveValue("");
  }
});

import { test, expect } from "@playwright/test";
import { eventCategories } from "../../src/content/event-categories";
import { defaultWhatsAppMessage } from "../../src/lib/contact";
import { randomUUID } from "node:crypto";

test("official contact details, call links, map and metadata work", async ({ page }, testInfo) => {
  const originalViewport = page.viewportSize()!;
  await page.goto("/contact");
  await expect(page).toHaveTitle("Contact Us | NYRA EVENT MANAGEMENT CENTER");
  await expect(page.locator(".office-name")).toHaveText("NYRA EVENT MANAGEMENT CENTER");
  for (const number of ["+916379916603", "+919566110405"]) await expect(page.locator(`.office-call-links a[href="tel:${number}"]`)).toBeVisible();
  const directions = new URL((await page.locator(".office-actions").getByRole("link", { name: "Get Directions" }).getAttribute("href"))!);
  expect(directions.searchParams.get("destination")).toBe("22B, HIG Colony, Phase 1, Nolambur");
  const whatsapp = new URL((await page.locator(".office-actions").getByRole("link", { name: "WhatsApp enquiry" }).getAttribute("href"))!);
  expect(whatsapp.pathname).toBe("/916379916603"); expect(whatsapp.searchParams.get("text")).toBe(defaultWhatsAppMessage);
  await expect(page.locator(".contact-map iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Load location map" }).click();
  await expect(page.locator(".contact-map iframe")).toBeVisible();
  const map = new URL((await page.locator(".contact-map iframe").getAttribute("src"))!);
  expect(map.searchParams.get("q")).toBe("22B, HIG Colony, Phase 1, Nolambur");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld.name).toBe("NYRA EVENT MANAGEMENT CENTER"); expect(ld.contactPoint).toHaveLength(2);
  await expect(page.locator(".site-header .header-cta")).toHaveText("Contact Us");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Contact fits ${width}px`).toBe(true);
  }
  await page.setViewportSize(originalViewport);
  await page.screenshot({ path: `test-results/official-contact-${testInfo.project.name}.png`, fullPage: true });
});

test("official categories connect to all packages and the persistent event builder", async ({ page }) => {
  for (const category of eventCategories) {
    await page.goto(`/events/${category.id}`);
    await expect(page.locator("h1")).toHaveText(category.title);
    await expect(page.locator(".occasion-links a")).toHaveCount(category.occasions.length);
    await expect(page.locator(".directory-card")).toHaveCount(11);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  await page.locator(".directory-card").filter({ hasText: "Photography and Videography" }).click();
  await expect(page.locator(".occasion-context")).toContainText("Reunions & Private Parties");
  await page.getByRole("button", { name: "Select Package: Essential for Photography and Videography", exact: true }).click();
  await page.goto("/my-event");
  await expect(page.getByLabel("Event type", { exact: true })).toHaveValue("Family reunions");
  await expect(page.locator(".review-lines")).toContainText("Photography and Videography");
  await page.goto("/curate-your-event?occasion=baby-shower");
  await expect(page.getByLabel("Specific occasion")).toHaveValue("baby-shower");
  await page.goto("/my-event");
  await expect(page.getByLabel("Event type", { exact: true })).toHaveValue("Baby showers");
  await expect(page.locator(".review-lines")).toContainText("Photography and Videography");
});

test("saved plans prefill the official WhatsApp enquiry and keep the budget intact", async ({ page }) => {
  await page.goto("/services/food-catering");
  await page.getByRole("button", { name: "Select Package: Essential for Food and Catering", exact: true }).click();
  await page.locator(".package-editor").getByLabel("Estimated guest count", { exact: true }).fill("100");
  await page.locator(".package-editor").getByLabel("Custom requirements for Food and Catering").fill("Include a Jain meal option.");
  await page.goto("/my-event");
  await page.getByLabel("Event date", { exact: true }).fill("2027-12-08");
  await page.getByLabel("Overall event budget (INR)").fill("150000");
  const url = new URL((await page.getByRole("link", { name: "Enquire with Nyra on WhatsApp", exact: true }).getAttribute("href"))!);
  expect(url.pathname).toBe("/916379916603");
  for (const text of ["Guests: 100", "2027-12-08", "1,50,000", "35,000", "Food and Catering", "Essential", "Include a Jain meal option."]) expect(url.searchParams.get("text")).toContain(text);
  await expect(page.locator(".floating-whatsapp")).toHaveAttribute("href", url.href);
  await page.reload(); await expect(page.locator(".review-total")).toContainText("35,000");
});

test("direct enquiry sends selected official occasion and required services without false success", async ({ page }, testInfo) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `business-${randomUUID()}` });
  await page.goto("/contact?event=school-reunion");
  await expect(page.getByLabel("Event type", { exact: false })).toHaveValue("school-reunion");
  await page.getByLabel("Full name", { exact: false }).fill("Local Preview");
  await page.getByLabel("Mobile number").fill("+919000000000");
  await page.getByLabel("Email address").fill("preview@example.com");
  await page.getByRole("checkbox", { name: "Food and Catering", exact: true }).check();
  await page.getByRole("checkbox", { name: "Digital Invitations", exact: true }).check();
  await page.getByLabel("Additional requirements").fill("A reunion lunch with our classmates.");
  await page.getByLabel(/I agree that/).check();
  await page.waitForTimeout(2100);
  const response = page.waitForResponse("**/api/enquiry");
  const request = page.waitForRequest(request => request.url().endsWith("/api/enquiry") && request.method() === "POST");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  const payload = (await request).postDataJSON();
  expect(payload.eventType).toBe("school-reunion"); expect(payload.requiredServices).toEqual(["food-catering", "digital-invitations"]);
  expect((await response).status()).toBe(503);
  await expect(page.locator('.form-status[role="alert"]')).toContainText("has not been sent");
});

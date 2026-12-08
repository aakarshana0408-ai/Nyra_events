import { test, expect } from "@playwright/test";

test("all public routes load, images render, and layouts fit the viewport", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const route of ["/", "/services", "/design-your-event", "/portfolio", "/about", "/faq", "/contact", "/privacy", "/portfolio/a-celebration-rooted-in-tradition", "/portfolio/an-evening-in-bloom", "/portfolio/a-gathering-with-purpose", "/portfolio/marigold-mornings"]) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${route} has horizontal overflow`).toBe(true);
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveJSProperty("complete", true);
      expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    }
  }
  expect(errors).toEqual([]);
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.screenshot({ path: `test-results/hero-${testInfo.project.name}.png` });
  for (const image of await page.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty("complete", true);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: `test-results/home-${testInfo.project.name}.png`, fullPage: true });
  await page.goto("/contact");
  await page.screenshot({ path: `test-results/contact-${testInfo.project.name}.png`, fullPage: true });
  if (testInfo.project.name === "mobile") {
    for (const width of [320, 375, 768, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `Home fits ${width}px`).toBe(true);
      const actions = await page.locator(".hero-actions").boundingBox();
      const discovery = await page.locator(".hero-scroll").boundingBox();
      expect(actions!.y + actions!.height + 20, `Hero actions clear discovery at ${width}px`).toBeLessThan(discovery!.y);
      const whatsapp = await page.locator(".floating-whatsapp").boundingBox();
      for (const link of await page.locator(".hero-actions a, .hero-scroll, .hero-caption").all()) {
        const box = await link.boundingBox();
        expect(box!.x < whatsapp!.x + whatsapp!.width && box!.x + box!.width > whatsapp!.x && box!.y < whatsapp!.y + whatsapp!.height && box!.y + box!.height > whatsapp!.y, `WhatsApp clears hero controls at ${width}px`).toBe(false);
      }
      if (width < 760) {
        const caption = await page.locator(".hero-caption").boundingBox();
        expect(actions!.y + actions!.height + 10, `Hero actions clear caption at ${width}px`).toBeLessThan(caption!.y);
      }
    }
  }
});

test("gallery filters show the right concepts and link to detail pages", async ({ page }) => {
  await page.goto("/portfolio");
  await expect(page.locator(".portfolio-grid .project-card")).toHaveCount(4);
  for (const [filter, count] of [["Weddings", 2], ["Corporate", 1], ["Private Celebrations", 1]] as const) {
    await page.getByRole("button", { name: filter, exact: true }).click();
    await expect(page.locator(".portfolio-grid .project-card")).toHaveCount(count);
    await expect(page.getByRole("button", { name: filter, exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByRole("button", { name: "All events" }).click();
  await page.locator(".portfolio-grid .project-card h3 a").first().click();
  await expect(page.locator("h1")).toHaveText("Rooted in tradition");
});

test("menu, keyboard navigation and FAQ work", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  if (testInfo.project.name === "mobile") {
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await open.click();
    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "FAQs", exact: true }).click();
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  } else await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "FAQs" }).click();
  const question = page.locator(".faq-list summary").first();
  await question.click();
  await expect(page.locator(".faq-list details").first()).toHaveAttribute("open", "");
});

test("enquiry validates fields and honestly reports unavailable delivery", async ({ page }) => {
  await page.goto("/contact?event=corporate");
  await expect(page.getByLabel("Event type", { exact: false })).toHaveValue("corporate");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(page.getByLabel("Full name", { exact: false })).toBeFocused();
  await expect(page.locator("#name-error")).toBeVisible();
  await page.getByLabel("Full name", { exact: false }).fill("Preview Test");
  await page.getByLabel("Mobile number").fill("+91 90000 00000");
  await page.getByLabel("Email address").fill("preview@example.com");
  await page.getByLabel("Additional requirements").fill("This is a local preview test of the enquiry form.");
  await page.getByLabel(/I agree that/).check();
  await expect(page.getByLabel("Preferred event date", { exact: true })).toBeDisabled();
  // The server rejects bot-like submissions completed in under two seconds.
  await page.waitForTimeout(2100);
  const response = page.waitForResponse("**/api/enquiry");
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  expect((await response).status()).toBe(503);
  await expect(page.locator('.form-status[role="alert"]')).toContainText("has not been sent");
  await expect(page.getByLabel("Full name", { exact: false })).toHaveValue("Preview Test");
  await page.getByLabel("I have a date").check();
  await expect(page.getByLabel("Preferred event date", { exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Send enquiry", exact: true }).click();
  await expect(page.locator("#preferredDate-error")).toBeVisible();
});

test("404, sitemap, robots, social preview and internal links are valid", async ({ page, request }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found | NYRA EVENT MANAGEMENT CENTER");
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  expect((await request.get("/sitemap.xml")).status()).toBe(200);
  expect((await request.get("/robots.txt")).status()).toBe(200);
  const social = await request.get("/opengraph-image");
  expect(social.status()).toBe(200);
  expect(social.headers()["content-type"]).toContain("image/png");
  const visited = new Set<string>();
  for (const path of ["/", "/services", "/portfolio", "/about", "/faq", "/contact", "/privacy"]) {
    await page.goto(path);
    const links = await page.locator('a[href^="/"]').evaluateAll(elements => elements.map(el => el.getAttribute("href")!));
    for (const href of links) {
      const target = href.split("#")[0];
      if (!visited.has(target)) { expect((await request.get(target)).status(), target).toBe(200); visited.add(target); }
      if (href.includes("#")) {
        const [route, id] = href.split("#");
        const html = await (await request.get(route || path)).text();
        expect(html, href).toContain(`id="${id}"`);
      }
    }
  }
});

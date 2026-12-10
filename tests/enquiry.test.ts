import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { POST } from "../src/app/api/enquiry/route";
import { eventStyles } from "../src/content/event-styles";
import { emptyPlan, newSelection, newDecorationDesignSelection } from "../src/lib/plan";
import { decorationDesigns } from "../src/content/decoration";

const originalFetch = global.fetch;
const saved = { key: process.env.RESEND_API_KEY, from: process.env.ENQUIRY_FROM, to: process.env.ENQUIRY_TO, url: process.env.SITE_URL, redisUrl: process.env.UPSTASH_REDIS_REST_URL, redisToken: process.env.UPSTASH_REDIS_REST_TOKEN };
afterEach(() => {
  global.fetch = originalFetch;
  for (const [key, value] of Object.entries({ RESEND_API_KEY: saved.key, ENQUIRY_FROM: saved.from, ENQUIRY_TO: saved.to, SITE_URL: saved.url, UPSTASH_REDIS_REST_URL: saved.redisUrl, UPSTASH_REDIS_REST_TOKEN: saved.redisToken })) {
    if (value === undefined) delete process.env[key]; else process.env[key] = value;
  }
});
function payload(overrides = {}) {
  return { name: "Test Person", phone: "+91 90000 00000", email: "test@example.com", eventType: "weddings", dateFlexible: true, preferredDate: "", venue: "", guestCount: "", budget: "", message: "A small celebration with family.", consent: true, website: "", startedAt: Date.now() - 10000, submissionId: randomUUID(), ...overrides };
}
function request(body: unknown, origin = "http://localhost:3000") {
  process.env.SITE_URL = "http://localhost:3000";
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  return new NextRequest("http://localhost:3000/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Origin: origin, "x-forwarded-for": randomUUID() }, body: JSON.stringify(body) });
}
function configureEmail() { process.env.RESEND_API_KEY = "test-server-key"; process.env.ENQUIRY_FROM = "Test <test@example.com>"; process.env.ENQUIRY_TO = "owner@example.com"; }

test("rejects missing required details with actionable field errors", async () => {
  const response = await POST(request(payload({ name: "", email: "bad", consent: false })));
  assert.equal(response.status, 400);
  const result = await response.json();
  assert.match(result.fields.name, /name/);
  assert.match(result.fields.email, /email/);
  assert.match(result.fields.consent, /agree/);
});
test("accepts an undecided date and venue but never simulates an unconfigured send", async () => {
  delete process.env.RESEND_API_KEY;
  const response = await POST(request(payload()));
  assert.equal(response.status, 503);
  const result = await response.json();
  assert.equal(result.success, undefined);
  assert.match(result.error, /has not been sent/);
});
test("requires a real calendar date if a date is chosen", async () => {
  for (const preferredDate of ["", "2027-02-30", "2027-13-01"]) {
    const response = await POST(request(payload({ dateFlexible: false, preferredDate })));
    assert.equal(response.status, 400);
    assert.ok((await response.json()).fields.preferredDate);
  }
});
test("rejects spam, too-fast submissions and foreign origins", async () => {
  assert.equal((await POST(request(payload({ website: "spam" })))).status, 400);
  assert.equal((await POST(request(payload({ startedAt: Date.now() })))).status, 400);
  assert.equal((await POST(request(payload(), "https://other.example"))).status, 403);
});
test("limits request size before parsing", async () => {
  const response = await POST(request(payload({ message: "a".repeat(70000) })));
  assert.equal(response.status, 413);
});
test("success requires a provider acceptance ID; sends server credentials and plain text", async () => {
  configureEmail();
  const input = payload();
  let called = false;
  global.fetch = (async (url, init) => {
    called = true;
    assert.equal(url, "https://api.resend.com/emails");
    const headers = init?.headers as Record<string, string>;
    assert.equal(headers.Authorization, "Bearer test-server-key");
    assert.equal(headers["Idempotency-Key"], `nyra-${input.submissionId}`);
    const email = JSON.parse(init?.body as string);
    assert.equal(email.reply_to, "test@example.com");
    assert.equal(email.html, undefined);
    assert.match(email.text, /Still deciding/);
    assert.match(email.text, /Event style: No style selected/);
    return Response.json({ id: "provider-accepted-id" });
  }) as typeof fetch;
  const response = await POST(request(input));
  assert.ok(called);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
});
test("provider rejection, malformed acceptance and network failures never return success", async () => {
  configureEmail();
  for (const providerResult of [Response.json({ message: "rejected" }, { status: 403 }), Response.json({})]) {
    global.fetch = (async () => providerResult) as typeof fetch;
    const response = await POST(request(payload()));
    assert.equal(response.status, 502);
    assert.equal((await response.json()).success, undefined);
  }
  global.fetch = (async () => { throw new Error("network failure"); }) as typeof fetch;
  assert.equal((await POST(request(payload()))).status, 502);
});
test("repeated attempts are rate-limited", async () => {
  delete process.env.RESEND_API_KEY;
  const sharedIp = randomUUID();
  let lastStatus = 0;
  for (let i = 0; i < 6; i++) {
    const req = request(payload());
    req.headers.set("x-forwarded-for", sharedIp);
    lastStatus = (await POST(req)).status;
  }
  assert.equal(lastStatus, 429);
});

for (const style of eventStyles) {
  test(`delivers the validated ${style.title} selection to Nyra`, async () => {
    configureEmail();
    let emailText = "";
    global.fetch = (async (_url, init) => {
      emailText = JSON.parse(init?.body as string).text;
      return Response.json({ id: "accepted-lookbook-enquiry" });
    }) as typeof fetch;
    const response = await POST(request(payload({ concept: style.id })));
    assert.equal(response.status, 200);
    assert.ok(emailText.includes(`Event style: ${style.title} (Concept inspiration)`));
  });
}

test("removing a concept sends no style selection, while unknown IDs are rejected", async () => {
  configureEmail();
  let emailText = "";
  global.fetch = (async (_url, init) => {
    emailText = JSON.parse(init?.body as string).text;
    return Response.json({ id: "accepted-without-style" });
  }) as typeof fetch;
  assert.equal((await POST(request(payload({ concept: "" })))).status, 200);
  assert.match(emailText, /Event style: No style selected/);
  assert.ok(!eventStyles.some(style => emailText.includes(style.title)));
  const invalid = await POST(request(payload({ concept: "unknown-or-tampered-style" })));
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).fields.concept, /available event style/);
});

test("attached event plans are re-priced on the server and included in quotation emails", async () => {
  configureEmail();
  const plan = emptyPlan(); plan.event.guests = 100; plan.event.location = "Chennai";
  plan.selections["food-catering"] = { ...newSelection(), notes: "No onion please." };
  let emailText = "";
  global.fetch = (async (_url, init) => { emailText = JSON.parse(init?.body as string).text; return Response.json({ id: "accepted-event-plan" }); }) as typeof fetch;
  const response = await POST(request(payload({ purpose: "quotation", eventPlan: { ...plan, subtotal: 1 } })));
  assert.equal(response.status, 200);
  assert.match(emailText, /ATTACHED EVENT PLAN/); assert.match(emailText, /35,000/); assert.match(emailText, /No onion please/); assert.match(emailText, /Request: quotation/);
  const invalid = await POST(request(payload({ eventPlan: { ...plan, selections: { invented: newSelection() } } })));
  assert.equal(invalid.status, 400);
});

test("accepts the actual browser Host when Next normalises a local preview URL", async () => {
  delete process.env.RESEND_API_KEY;
  process.env.SITE_URL = "http://localhost:3000";
  const req = new NextRequest("http://localhost:3001/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Host: "127.0.0.1:3001", Origin: "http://127.0.0.1:3001", "x-forwarded-for": randomUUID() }, body: JSON.stringify(payload()) });
  assert.equal((await POST(req)).status, 503);
  const foreign = new NextRequest("http://localhost:3001/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json", Host: "127.0.0.1:3001", Origin: "https://attacker.example" }, body: JSON.stringify(payload()) });
  assert.equal((await POST(foreign)).status, 403);
});

test("a decoration-only plan delivers the canonical design and preferences without an invented price", async () => {
  configureEmail();
  const plan = emptyPlan();
  plan.decorationDesign = newDecorationDesignSelection(decorationDesigns[9]);
  plan.decorationDesign.preferences.colourScheme = "Ivory and gold";
  plan.decorationDesign.requirements = "Leave room for an accessible entrance.";
  let emailText = "";
  global.fetch = (async (_url, init) => { emailText = JSON.parse(init?.body as string).text; return Response.json({ id: "accepted-decoration-reference" }); }) as typeof fetch;
  assert.equal((await POST(request(payload({ purpose: "quotation", eventPlan: plan })))).status, 200);
  assert.match(emailText, /Decoration design #10/);
  assert.ok(emailText.includes(decorationDesigns[9].name));
  assert.match(emailText, /Ivory and gold/);
  assert.match(emailText, /accessible entrance/);
  assert.match(emailText, /No catalogue price or association with a package tier is confirmed/);
  const invalid = { ...plan, decorationDesign: { ...plan.decorationDesign, name: "Tampered design" } };
  assert.equal((await POST(request(payload({ eventPlan: invalid })))).status, 400);
});

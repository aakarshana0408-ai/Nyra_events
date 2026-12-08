import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultWhatsAppMessage, phoneUrl, whatsappUrl } from "../src/lib/contact";
import { emptyPlan, newSelection } from "../src/lib/plan";
import { localBusinessJsonLd } from "../src/lib/metadata";
import { officialEventTypes } from "../src/content/event-categories";
import { enquirySchema, enquiryText } from "../src/lib/enquiry-schema";
import { randomUUID } from "node:crypto";

test("business WhatsApp enquiry uses the confirmed number and exact opening message", () => {
  const url = new URL(whatsappUrl());
  assert.equal(url.origin + url.pathname, "https://wa.me/916379916603");
  assert.equal(url.searchParams.get("text"), defaultWhatsAppMessage);
  assert.equal(phoneUrl("+91 9566110405"), "tel:+919566110405");
});
test("WhatsApp enquiry automatically includes the current plan and custom requirements", () => {
  const plan = emptyPlan();
  plan.event = { type: "Baby showers", date: "2027-03-20", guests: 80, location: "Nolambur", budget: 125000 };
  plan.selections["photography-videography"] = { ...newSelection("Signature"), notes: "Family portraits before lunch." };
  const message = new URL(whatsappUrl(plan)).searchParams.get("text")!;
  for (const detail of ["Baby showers", "2027-03-20", "Guests: 80", "1,25,000", "Signature", "Family portraits before lunch.", "NYRA EVENT MANAGEMENT CENTER"]) assert.ok(message.includes(detail), detail);
  delete plan.selections["photography-videography"];
  assert.ok(!new URL(whatsappUrl(plan)).searchParams.get("text")!.includes("Family portraits"));
});
test("all official occasions and selected service requirements reach the enquiry text", () => {
  for (const occasion of officialEventTypes) {
    const data = enquirySchema.parse({ name: "Test Person", phone: "+919000000000", email: "test@example.com", eventType: occasion.id, requiredServices: ["photography-videography", "food-catering"], dateFlexible: true, preferredDate: "", venue: "Nolambur", guestCount: "80", budget: "125000", message: "Please plan a family celebration.", consent: true, website: "", startedAt: Date.now(), submissionId: randomUUID() });
    const text = enquiryText(data);
    assert.ok(text.includes(`Event: ${occasion.label}`));
    assert.ok(text.includes("Required services: Photography and Videography, Food and Catering"));
    assert.equal(enquirySchema.safeParse({ ...data, requiredServices: ["invented-vendor"] }).success, false);
  }
});
test("LocalBusiness data contains supplied contact details without invented business fields", () => {
  const data = localBusinessJsonLd();
  assert.equal(data.name, "NYRA EVENT MANAGEMENT CENTER");
  assert.equal(data.address.streetAddress, "22B, HIG Colony, Phase 1");
  assert.equal(data.address.addressLocality, "Nolambur");
  assert.deepEqual(data.contactPoint.map(contact => contact.telephone), ["+91 6379916603", "+91 9566110405"]);
  for (const field of ["email", "sameAs", "openingHours", "geo"]) assert.ok(!(field in data));
});

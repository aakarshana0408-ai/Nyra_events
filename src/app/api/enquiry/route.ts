import { NextRequest, NextResponse } from "next/server";
import { enquirySchema, enquiryText, fieldErrors } from "@/lib/enquiry-schema";
import { allowEnquiry } from "@/lib/rate-limit";
import { emailConfigured } from "@/lib/email";
import { siteUrl } from "@/lib/metadata";

export const runtime = "nodejs";
const reply = (body: object, status: number, headers = {}) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  // Next may normalise a loopback hostname. The browser's actual Host still
  // identifies this same origin; this also supports protected Vercel previews.
  const host = request.headers.get("host");
  const requestOrigin = host ? `${requestUrl.protocol}//${host}` : requestUrl.origin;
  if (origin && ![siteUrl(), requestUrl.origin, requestOrigin].includes(origin)) return reply({ error: "Please send your enquiry from this website." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) return reply({ error: "Please submit the enquiry form." }, 415);
  let raw: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Please complete the enquiry form." }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 65536) { await reader.cancel(); return reply({ error: "Your enquiry is too long. Please shorten your message." }, 413); }
      chunks.push(value);
    }
    raw = JSON.parse(Buffer.concat(chunks).toString("utf-8"));
  } catch { return reply({ error: "We could not read the enquiry. Please try again." }, 400); }
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) return reply({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, 400);
  const data = parsed.data;
  const elapsed = Date.now() - data.startedAt;
  if (data.website || elapsed < 2000 || elapsed > 86400000) return reply({ error: "Please refresh the page, take a moment to complete the form, and try again." }, 400);
  try {
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await allowEnquiry(ip))) return reply({ error: "There have been several recent attempts. Please wait ten minutes before trying again." }, 429, { "Retry-After": "600" });
  } catch { return reply({ error: "Enquiries are temporarily unavailable. Please try again later. Your enquiry has not been sent." }, 503); }
  if (!emailConfigured()) return reply({ error: "Email delivery is not connected in this preview. Your enquiry has not been sent. Please call Nyra or use the WhatsApp enquiry button." }, 503);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Idempotency-Key": `nyra-${data.submissionId}` },
      body: JSON.stringify({ from: process.env.ENQUIRY_FROM, to: [process.env.ENQUIRY_TO], reply_to: data.email, subject: "New event enquiry | NYRA EVENT MANAGEMENT CENTER", text: enquiryText(data) }),
      signal: AbortSignal.timeout(12000),
    });
    const result = await response.json() as { id?: string };
    if (!response.ok || !result.id) return reply({ error: "We could not deliver your enquiry. Your details are still in the form; please try again shortly." }, 502);
    return reply({ success: true, message: "Your enquiry has been submitted. Thank you for sharing your occasion with NYRA EVENT MANAGEMENT CENTER." }, 200);
  } catch { return reply({ error: "We could not confirm delivery. Your details are still in the form. Please try again shortly." }, 502); }
}

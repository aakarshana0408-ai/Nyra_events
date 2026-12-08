export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.ENQUIRY_FROM?.trim() && process.env.ENQUIRY_TO?.trim());
}

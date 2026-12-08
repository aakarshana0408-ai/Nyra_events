import type { EventPlan } from "./plan";
import { proposalText } from "./plan";

export async function downloadProposal(plan: EventPlan) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  // Embed the local DM Sans font for Indian currency and typography support.
  const response = await fetch("/fonts/font-4.woff2");
  if (!response.ok) throw new Error("The proposal font could not be loaded.");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  pdf.addFileToVFS("NyraSans.ttf", btoa(binary));
  pdf.addFont("NyraSans.ttf", "NyraSans", "normal");
  pdf.setFont("NyraSans", "normal");
  const page = () => {
    pdf.setFillColor(250, 247, 240); pdf.rect(0, 0, 210, 297, "F");
    pdf.setDrawColor(167, 137, 83); pdf.line(18, 22, 192, 22);
    pdf.setTextColor(89, 35, 48); pdf.setFontSize(16); pdf.text("NYRA EVENT MANAGEMENT CENTER", 18, 16);
    pdf.setFontSize(8); pdf.setTextColor(109, 103, 97); pdf.text("Personal event proposal · Indicative, subject to confirmation", 18, 286);
    pdf.text(String(pdf.getNumberOfPages()), 190, 286, { align: "right" });
  };
  page();
  let y = 34;
  pdf.setFontSize(10);
  for (const paragraph of proposalText(plan).split("\n").slice(1)) {
    const lines = pdf.splitTextToSize(paragraph || " ", 171) as string[];
    for (const line of lines) {
      if (y > 272) { pdf.addPage(); page(); y = 34; pdf.setFontSize(10); }
      pdf.setTextColor(48, 45, 42); pdf.text(line, 19, y); y += 5.8;
    }
  }
  pdf.save("NYRA-Event-Management-Center-Proposal.pdf");
}

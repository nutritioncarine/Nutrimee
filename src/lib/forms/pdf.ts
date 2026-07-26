import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { FormField } from "./field-types";

/** Nettoie le texte pour l'encodage WinAnsi de pdf-lib (Helvetica). */
function sanitize(s: string): string {
  return s
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, "...")
    .replace(/[→]/g, "->")
    .replace(/ /g, " ")
    .split("")
    .filter((c) => c.charCodeAt(0) <= 255)
    .join("");
}

function formatAnswer(field: FormField, value: unknown): string {
  if (value == null || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : "—";
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  return String(value);
}

function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const out: string[] = [];
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/);
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
        out.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    out.push(line);
  }
  return out;
}

export interface PdfInput {
  templateTitle: string;
  clientName: string;
  filledOn: string;
  fields: FormField[];
  answers: Record<string, unknown>;
}

export async function buildFormPdf(input: PdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const A4 = { w: 595.28, h: 841.89 };
  const margin = 50;
  const maxWidth = A4.w - 2 * margin;
  let page: PDFPage = doc.addPage([A4.w, A4.h]);
  let y = A4.h - margin;

  const ensureSpace = (needed: number) => {
    if (y - needed < margin) {
      page = doc.addPage([A4.w, A4.h]);
      y = A4.h - margin;
    }
  };

  const write = (text: string, f: PDFFont, size: number, color = rgb(0.1, 0.1, 0.1)) => {
    for (const line of wrapLines(sanitize(text), f, size, maxWidth)) {
      ensureSpace(size + 4);
      page.drawText(line, { x: margin, y, size, font: f, color });
      y -= size + 4;
    }
  };

  write(input.templateTitle, bold, 18);
  y -= 6;
  write(`Client : ${input.clientName}`, font, 11, rgb(0.35, 0.35, 0.35));
  write(`Édité le ${input.filledOn}`, font, 11, rgb(0.35, 0.35, 0.35));
  y -= 10;

  for (const field of input.fields) {
    ensureSpace(40);
    write(field.label, bold, 12);
    write(formatAnswer(field, input.answers[field.id]), font, 11);
    y -= 8;
  }

  return doc.save();
}

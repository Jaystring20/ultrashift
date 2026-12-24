// Shared writer for the printable PDFs. It keeps the margins and page breaks in one place,
// keeps a question with its answer, adds the brand header and page numbers, and stays in
// black, grey and the brand navy so it prints cleanly in black and white.
import type { jsPDF } from "jspdf";

export const PDF_MARGIN = 18;
const BASE_LINE = 6;
const INK: [number, number, number] = [24, 28, 40];
const MUTED: [number, number, number] = [95, 98, 110];
const RULE: [number, number, number] = [170, 172, 180];
export const LOGO_PATH = "/clarity/ultrashift-logo-print.png";
const LOGO_RATIO = 453 / 1920;

export interface Para {
  text: string;
  size?: number;
  bold?: boolean;
  italic?: boolean;
  gap?: number; // mm after the paragraph
  indent?: number; // mm
  muted?: boolean;
}

export interface PdfWriter {
  doc: jsPDF;
  width: number;
  para: (p: Para) => void;
  // Writes paragraphs that belong together. Moves them all to a new page if they do not fit,
  // so a question never ends up on a different page from its answer.
  block: (paras: Para[], gapAfter?: number) => void;
  // Writes paragraphs one after another, allowed to break across pages. For long readings.
  flow: (paras: Para[], gapAfter?: number) => void;
  ensureSpace: (mm: number) => void;
  advance: (mm: number) => void;
  rule: () => void;
  getY: () => number;
  setY: (v: number) => void;
  logo: (dataUrl: string) => void;
  finish: (footer: string) => void;
}

function lineHeight(size: number): number {
  return BASE_LINE * (size / 11);
}

export function createWriter(doc: jsPDF): PdfWriter {
  const pageHeight = doc.internal.pageSize.getHeight();
  const width = doc.internal.pageSize.getWidth() - PDF_MARGIN * 2;
  const bottom = pageHeight - PDF_MARGIN - 8; // room for the footer
  let y = PDF_MARGIN;

  const ensureSpace = (mm: number) => {
    if (y + mm > bottom) {
      doc.addPage();
      y = PDF_MARGIN;
    }
  };

  const measure = (p: Para): number => {
    const size = p.size ?? 11;
    doc.setFont("helvetica", p.bold ? "bold" : p.italic ? "italic" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(p.text, width - (p.indent ?? 0)) as string[];
    return lines.length * lineHeight(size) + (p.gap ?? 0);
  };

  const para = (p: Para) => {
    const size = p.size ?? 11;
    doc.setFont("helvetica", p.bold ? "bold" : p.italic ? "italic" : "normal");
    doc.setFontSize(size);
    const [r, g, b] = p.muted ? MUTED : INK;
    doc.setTextColor(r, g, b);
    const lines = doc.splitTextToSize(p.text, width - (p.indent ?? 0)) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight(size));
      doc.text(line, PDF_MARGIN + (p.indent ?? 0), y);
      y += lineHeight(size);
    }
    y += p.gap ?? 0;
  };

  const block = (paras: Para[], gapAfter = 3) => {
    const total = paras.reduce((sum, p) => sum + measure(p), 0) + gapAfter;
    const available = bottom - PDF_MARGIN;
    // A block that fits a page moves whole. A longer one is written paragraph by paragraph.
    if (total <= available) ensureSpace(total);
    for (const p of paras) para(p);
    y += gapAfter;
  };

  return {
    doc,
    width,
    para,
    block,
    flow: (paras: Para[], gapAfter = 3) => {
      for (const p of paras) para(p);
      y += gapAfter;
    },
    ensureSpace,
    advance: (mm: number) => {
      y += mm;
    },
    getY: () => y,
    setY: (v: number) => {
      y = v;
    },
    rule: () => {
      ensureSpace(4);
      doc.setDrawColor(RULE[0], RULE[1], RULE[2]);
      doc.setLineWidth(0.2);
      doc.line(PDF_MARGIN, y, PDF_MARGIN + width, y);
      y += 5;
    },
    logo: (dataUrl: string) => {
      const logoWidth = 56;
      const logoHeight = logoWidth * LOGO_RATIO;
      ensureSpace(logoHeight + 4);
      doc.addImage(dataUrl, "PNG", PDF_MARGIN, y, logoWidth, logoHeight);
      y += logoHeight + 6;
    },
    finish: (footer: string) => {
      const pages = doc.getNumberOfPages();
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
        const footerY = pageHeight - 10;
        doc.text(footer, PDF_MARGIN, footerY);
        doc.text(`Page ${i} of ${pages}`, PDF_MARGIN + width, footerY, { align: "right" });
      }
    },
  };
}

// Header used on every printable: the logo, the participant's name, the title and the date.
export function writeHeader(
  w: PdfWriter,
  opts: { logo: string | null; name: string; title: string; subtitle: string; date: Date },
): void {
  if (opts.logo) w.logo(opts.logo);
  if (opts.name) w.para({ text: opts.name, size: 12, bold: true, gap: 1 });
  w.para({
    text: opts.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
    size: 9,
    muted: true,
    gap: 4,
  });
  w.para({ text: opts.title, size: 20, bold: true, gap: 1 });
  w.para({ text: opts.subtitle, size: 11, muted: true, gap: 3 });
  w.rule();
}

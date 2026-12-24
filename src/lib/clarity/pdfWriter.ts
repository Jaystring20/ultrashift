// Small text writer shared by the printable PDFs. Keeps the page margin, the line height and
// the page breaks in one place. Output is black on white so it prints cleanly.
import type { jsPDF } from "jspdf";

export const PDF_MARGIN = 18;
const LINE = 6;

export interface PdfWriter {
  doc: jsPDF;
  write: (text: string, opts?: { size?: number; bold?: boolean; gap?: number; indent?: number }) => void;
  ensureSpace: (needed: number) => void;
  advance: (mm: number) => void;
  getY: () => number;
  setY: (y: number) => void;
  width: number;
}

export function createWriter(doc: jsPDF): PdfWriter {
  const width = doc.internal.pageSize.getWidth() - PDF_MARGIN * 2;
  let y = PDF_MARGIN;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - PDF_MARGIN) {
      doc.addPage();
      y = PDF_MARGIN;
    }
  };

  const write = (text: string, opts: { size?: number; bold?: boolean; gap?: number; indent?: number } = {}) => {
    const size = opts.size ?? 11;
    const indent = opts.indent ?? 0;
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, width - indent) as string[];
    for (const line of lines) {
      ensureSpace(LINE);
      doc.text(line, PDF_MARGIN + indent, y);
      y += LINE * (size / 11);
    }
    y += opts.gap ?? 0;
  };

  return {
    doc,
    write,
    ensureSpace,
    advance: (mm: number) => {
      y += mm;
    },
    getY: () => y,
    setY: (v: number) => {
      y = v;
    },
    width,
  };
}

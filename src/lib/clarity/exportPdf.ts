// PDF of a participant's own saved worksheets for one lens. Built in the browser
// from the saved data, so it needs no server call and no facilitator access.
// The PDF uses the latest saved version of each field, and each answer shows
// the date it was last saved.

import { jsPDF } from "jspdf";
import { LENSES, findStage, type FieldDef } from "@/lib/clarity/stages";
import { latestValue, type ClarityState } from "@/lib/clarity/store";

const MARGIN = 18;
const LINE = 6;

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

// Latest saved timestamp across a stage's fields, or null when nothing is saved.
function lastSaved(state: ClarityState, stageKey: string): string | null {
  let latest: string | null = null;
  for (const id of Object.keys(state.entries)) {
    if (!id.startsWith(`${stageKey}.`)) continue;
    const versions = state.entries[id];
    const at = versions[versions.length - 1]?.savedAt;
    if (at && (!latest || at > latest)) latest = at;
  }
  return latest;
}

function fieldText(field: FieldDef, value: string | boolean | undefined): string {
  if (field.kind === "checkbox") return value ? "Yes" : "No";
  const text = typeof value === "string" ? value.trim() : "";
  return text || "Not answered yet";
}

// Returns the file name the PDF should be saved as, e.g. self-2026-12-20.pdf.
export function worksheetFileName(lensKey: string, today: Date = new Date()): string {
  const d = today.toISOString().slice(0, 10);
  return `${lensKey}-${d}.pdf`;
}

export function exportLensPdf(state: ClarityState, lensKey: string): void {
  const lens = LENSES.find((l) => l.key === lensKey);
  if (!lens) throw new Error("Unknown lens");

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const width = doc.internal.pageSize.getWidth() - MARGIN * 2;
  let y = MARGIN;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - MARGIN) {
      doc.addPage();
      y = MARGIN;
    }
  };

  const write = (text: string, opts: { size?: number; bold?: boolean; gap?: number } = {}) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 11);
    const lines = doc.splitTextToSize(text, width) as string[];
    for (const line of lines) {
      ensureSpace(LINE);
      doc.text(line, MARGIN, y);
      y += LINE * ((opts.size ?? 11) / 11);
    }
    y += opts.gap ?? 0;
  };

  write("Ultrashift Clarity Lab", { size: 10, gap: 2 });
  write(`${lens.label} worksheets`, { size: 18, bold: true, gap: 2 });
  write(`Exported ${fmtDate(new Date().toISOString())}`, { size: 9, gap: 6 });

  for (const stageKey of lens.stageKeys) {
    const stage = findStage(stageKey);
    if (!stage) continue;
    const saved = lastSaved(state, stageKey);
    if (!saved) continue; // Only worksheets with saved answers go in the PDF.

    ensureSpace(LINE * 3);
    write(stage.title, { size: 14, bold: true, gap: 1 });
    write(`Last saved ${fmtDate(saved)}`, { size: 9, gap: 3 });

    for (const field of stage.fields) {
      const value = latestValue(state, stageKey, field.key);
      write(field.label, { size: 10, bold: true });
      write(fieldText(field, value), { size: 11, gap: 3 });
    }
    y += 4;
  }

  doc.save(worksheetFileName(lens.key));
}

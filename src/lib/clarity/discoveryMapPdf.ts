// Printable discovery map: the temperament ring, the headline lines, each section with its
// choices and the person's own words, and any approved summary. Built in the browser from the
// saved data. Black and grey only, so it prints cleanly.
import { jsPDF } from "jspdf";
import type { ClarityState } from "@/lib/clarity/store";
import { NOT_EXPLORED, buildDiscoveryMap, type DiscoveryMap } from "@/lib/clarity/discoveryMap";
import { createWriter } from "@/lib/clarity/pdfWriter";
import { SCOPE_TITLE, fetchApprovedSummaries, type ApprovedSummary } from "@/lib/clarity/meaningSummary";

const RING_R = 34; // mm

// Grey level for each temperament in the ring: the most natural is darkest.
function greyFor(map: DiscoveryMap, key: string): number {
  if (map.balanced) return 190;
  if (map.dominant?.key === key) return 60;
  if (map.secondary?.key === key) return 140;
  return 230;
}

// Draws the four-part ring as filled wedges. Each wedge is a fan of thin triangles.
function drawRing(doc: jsPDF, map: DiscoveryMap, cx: number, cy: number): void {
  const steps = 24;
  const pt = (deg: number): [number, number] => {
    const t = (deg * Math.PI) / 180;
    return [cx + RING_R * Math.sin(t), cy - RING_R * Math.cos(t)];
  };
  // Each wedge is one filled polygon: centre, the arc, back to the centre. One polygon per
  // wedge leaves no seams between the pieces.
  map.parts.forEach((part, i) => {
    const g = greyFor(map, part.key);
    doc.setFillColor(g, g, g);
    const a1 = i * 90;
    const a2 = (i + 1) * 90;
    const arc: [number, number][] = [];
    for (let s = 0; s <= steps; s++) arc.push(pt(a1 + ((a2 - a1) * s) / steps));
    // Segments are relative to the previous point. Start at the centre.
    const segs: [number, number][] = [];
    let px = cx;
    let py = cy;
    for (const [x, y] of arc) {
      segs.push([x - px, y - py]);
      px = x;
      py = y;
    }
    segs.push([cx - px, cy - py]);
    doc.lines(segs, cx, cy, [1, 1], "F", true);
  });

  // White dividers between the wedges, then the outline and the labels.
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.8);
  for (let i = 0; i < 4; i++) {
    const [x, y] = pt(i * 90);
    doc.line(cx, cy, x, y);
  }
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.3);
  doc.circle(cx, cy, RING_R, "S");

  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  map.parts.forEach((part, i) => {
    const t = ((i * 90 + 45) * Math.PI) / 180;
    const r = RING_R + 4;
    const x = cx + r * Math.sin(t);
    const y = cy - r * Math.cos(t);
    const dominant = map.dominant?.key === part.key;
    doc.setFont("helvetica", dominant ? "bold" : "normal");
    const align = x < cx - 4 ? "right" : x > cx + 4 ? "left" : "center";
    doc.text(part.label, x, y, { align });
  });
  doc.setFont("helvetica", "normal");
}

function temperamentLine(map: DiscoveryMap): string {
  if (map.balanced) return "Balanced: no one tendency stands out more than the others.";
  if (!map.dominant) return NOT_EXPLORED;
  const second = map.secondary ? ` A second tendency also shows up: ${map.secondary.label}.` : "";
  return `Most natural: ${map.dominant.label}.${second}`;
}

export function buildDiscoveryMapPdf(
  state: ClarityState,
  summaries: ApprovedSummary[] = [],
  now: Date = new Date(),
): jsPDF {
  const map = buildDiscoveryMap(state);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = createWriter(doc);

  w.write("Ultrashift Clarity Lab", { size: 10, gap: 2 });
  w.write("My discovery map", { size: 20, bold: true, gap: 1 });
  w.write(
    `Exported ${now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`,
    { size: 9, gap: 4 },
  );

  // The ring sits on the left, the summary text beside it when there is room, else below.
  w.ensureSpace(RING_R * 2 + 16);
  const top = w.getY();
  drawRing(doc, map, 18 + RING_R + 14, top + RING_R + 8);
  w.setY(top + RING_R * 2 + 22);

  w.write(temperamentLine(map), { size: 11, bold: true, gap: 2 });
  if (map.parts.length > 0) {
    const names = map.light.map((p) => p.label);
    if (names.length > 0) w.write(`Also a light touch: ${names.join(", ")}`, { size: 9, gap: 2 });
  }
  if (map.recheck) {
    w.write("You chose Balanced and a tendency together. Worth a second look.", { size: 9, gap: 2 });
  }
  for (const line of map.headlines) {
    w.write(`• ${line}`, { size: 10, gap: 1 });
  }
  w.advance(4);

  for (const section of map.sections) {
    w.ensureSpace(20);
    w.write(section.title, { size: 13, bold: true, gap: 2 });
    for (const c of section.cards) {
      w.write(c.title, { size: 10, bold: true, gap: 1 });
      if (c.explored) {
        const text = [c.choice, c.note ? `In my own words: ${c.note}` : null].filter(Boolean).join(" · ");
        w.write(text, { size: 11, indent: 4, gap: 3 });
      } else {
        w.write(NOT_EXPLORED, { size: 11, indent: 4, gap: 3 });
      }
    }
    w.advance(3);
  }

  // Approved summaries only. A draft or a rejected reading is never printed.
  if (summaries.length > 0) {
    w.ensureSpace(20);
    w.write("Readings from my answers (approved)", { size: 13, bold: true, gap: 2 });
    for (const s of summaries) {
      w.write(SCOPE_TITLE[s.scope], { size: 10, bold: true, gap: 1 });
      w.write(s.body, { size: 11, indent: 4, gap: 3 });
    }
  }

  w.write("Only what you have chosen or written is shown. This is a mirror, not a score.", { size: 8, gap: 0 });
  return doc;
}

// Downloads the map. Approved summaries are included only once approved.
export async function downloadDiscoveryMapPdf(state: ClarityState): Promise<void> {
  const summaries = await fetchApprovedSummaries().catch(() => [] as ApprovedSummary[]);
  const now = new Date();
  const doc = buildDiscoveryMapPdf(state, summaries, now);
  doc.save(`discovery-map-${now.toISOString().slice(0, 10)}.pdf`);
}

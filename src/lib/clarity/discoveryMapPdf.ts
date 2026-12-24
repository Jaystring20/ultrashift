// Printable discovery map. It leads with the reading, as the page does: the meaning reading for
// Self, Situation, Strategy and Putting it together (an approved summary when there is one,
// otherwise the standard reading), then the Clarity Style explanation, then the temperament ring,
// then every question with the person's choice and their own words.
// Built in the browser from saved data. Black, grey and navy, so it prints cleanly.
import { jsPDF } from "jspdf";
import type { ClarityState } from "@/lib/clarity/store";
import { NOT_EXPLORED, buildDiscoveryMap, type DiscoveryMap } from "@/lib/clarity/discoveryMap";
import { createWriter, writeHeader, type Para, type PdfWriter } from "@/lib/clarity/pdfWriter";
import { SCOPE_TITLE, type ApprovedSummary, type SummaryScope } from "@/lib/clarity/meaningSummary";
import { STYLE_GUIDE, type PersonalStyleReading } from "@/lib/clarity/styleGuide";
import type { MeaningReading } from "@/lib/clarity/meaningReading";
import { loadPdfContext } from "@/lib/clarity/pdfContext";

const RING_R = 30; // mm

export interface MapPdfOptions {
  name?: string;
  logo?: string | null;
  summaries?: ApprovedSummary[];
  now?: Date;
}

// Grey level for each temperament in the ring: the most natural is darkest.
function greyFor(map: DiscoveryMap, key: string): number {
  if (map.balanced) return 190;
  if (map.dominant?.key === key) return 60;
  if (map.secondary?.key === key) return 140;
  return 230;
}

// The four-part ring as one filled polygon per part, with labels outside.
function drawRing(doc: jsPDF, map: DiscoveryMap, cx: number, cy: number): void {
  const steps = 24;
  const pt = (deg: number): [number, number] => {
    const t = (deg * Math.PI) / 180;
    return [cx + RING_R * Math.sin(t), cy - RING_R * Math.cos(t)];
  };
  map.parts.forEach((part, i) => {
    const g = greyFor(map, part.key);
    doc.setFillColor(g, g, g);
    const a1 = i * 90;
    const a2 = (i + 1) * 90;
    const arc: [number, number][] = [];
    for (let s = 0; s <= steps; s++) arc.push(pt(a1 + ((a2 - a1) * s) / steps));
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

  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.8);
  for (let i = 0; i < 4; i++) {
    const [x, y] = pt(i * 90);
    doc.line(cx, cy, x, y);
  }
  doc.setDrawColor(24, 28, 40);
  doc.setLineWidth(0.3);
  doc.circle(cx, cy, RING_R, "S");

  doc.setTextColor(24, 28, 40);
  doc.setFontSize(10);
  map.parts.forEach((part, i) => {
    const t = ((i * 90 + 45) * Math.PI) / 180;
    const r = RING_R + 4;
    const x = cx + r * Math.sin(t);
    const y = cy - r * Math.cos(t);
    doc.setFont("helvetica", map.dominant?.key === part.key ? "bold" : "normal");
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

// One meaning reading. An approved summary for the scope replaces the standard reading.
function writeReading(w: PdfWriter, scope: SummaryScope, reading: MeaningReading | undefined, approved: ApprovedSummary | undefined): void {
  // Heading kept with its first line; the body may run across pages.
  if (approved) {
    w.block([{ text: SCOPE_TITLE[scope], size: 12, bold: true, gap: 1 }, { text: "Written from my answers, approved", size: 8, muted: true, gap: 2 }], 0);
    w.flow([{ text: approved.body, size: 11, gap: 0 }], 5);
    return;
  }
  if (!reading) return;
  w.block([{ text: SCOPE_TITLE[scope], size: 12, bold: true, gap: 1 }, { text: "Standard reading", size: 8, muted: true, gap: 2 }], 0);
  const paras: Para[] = [{ text: reading.headline, size: 11, gap: 2 }];
  // Quotes come from the reading with their own quote marks already in place.
  for (const q of reading.quotes) paras.push({ text: q, size: 10, italic: true, indent: 4, gap: 1 });
  if (reading.gap) paras.push({ text: reading.gap, size: 9, muted: true, gap: 2 });
  paras.push({ text: `To bring to my session: ${reading.question}`, size: 10, gap: 0 });
  w.flow(paras, 5);
}

function writeStyle(w: PdfWriter, reading: PersonalStyleReading): void {
  const strongest = STYLE_GUIDE[reading.strongest];
  if (!strongest) return;
  w.block([{ text: "What my Clarity Style means", size: 14, bold: true, gap: 2 }], 0);
  w.block([{ text: `${strongest.name}: ${strongest.tagline}`, size: 12, bold: true, gap: 2 }, { text: reading.lead, size: 11, gap: 2 }], 2);
  if (reading.mix) w.block([{ text: reading.mix, size: 10, muted: true, gap: 0 }], 2);
  if (reading.dialect) {
    w.block(
      [
        { text: reading.dialect.title, size: 11, bold: true, gap: 1 },
        { text: reading.dialect.text, size: 10, gap: reading.dialect.tied ? 2 : 0 },
        ...(reading.dialect.tied
          ? [{ text: "Your two styles came out level, so read this as one possible leaning, not the whole picture.", size: 9, muted: true, gap: 0 }]
          : []),
      ],
      4,
    );
  } else {
    w.block([{ text: `A second style shows up once it gets two picks. Your reading stays on ${strongest.name} for now.`, size: 9, muted: true, gap: 0 }], 4);
  }
  const details: Para[] = [
    { text: strongest.meaning, size: 10, gap: 2 },
    { text: `In everyday life: ${strongest.inEveryday}`, size: 10, gap: 2 },
    { text: `The trap to watch for: ${strongest.blindSpot}`, size: 10, gap: 2 },
    { text: `What helps: ${strongest.needsFromOthers}`, size: 10, gap: 0 },
  ];
  w.block(details, 4);
  if (reading.picks.length > 0) {
    w.block([{ text: `From my answers, I chose ${reading.picks.map((p) => `"${p}"`).join(", ")}.`, size: 10, gap: 1 }], 2);
  }
  for (const n of reading.notes) w.block([{ text: `In my words: ${n}`, size: 10, italic: true, indent: 4, gap: 0 }], 2);
  const others = reading.others.filter((o) => o.picks > 0);
  for (const o of others) {
    w.block([{ text: `${o.name} (${o.picks} ${o.picks === 1 ? "pick" : "picks"}): ${o.meaning}`, size: 9, muted: true, gap: 0 }], 2);
  }
}

export function buildDiscoveryMapPdf(state: ClarityState, opts: MapPdfOptions = {}): jsPDF {
  const now = opts.now ?? new Date();
  const map = buildDiscoveryMap(state);
  const approved = new Map((opts.summaries ?? []).map((s) => [s.scope, s]));
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const w = createWriter(doc);

  writeHeader(w, {
    logo: opts.logo ?? null,
    name: opts.name ?? "",
    title: "My discovery map",
    subtitle: "Your reading first, then the answers behind it.",
    date: now,
  });

  // 1. The reading. Self, Situation, Strategy, then Putting it together.
  if (map.meaning) {
    w.block([{ text: "My reading", size: 16, bold: true, gap: 2 }], 2);
    writeReading(w, "self", map.meaning.self, approved.get("self"));
    writeReading(w, "situation", map.meaning.situation, approved.get("situation"));
    writeReading(w, "strategy", map.meaning.strategy, approved.get("strategy"));
    writeReading(w, "combined", map.meaning.combined, approved.get("combined"));
  } else {
    // The reading appears once the stages are complete. Approved summaries still show.
    for (const s of opts.summaries ?? []) writeReading(w, s.scope, undefined, s);
  }

  // 2. The Clarity Style explanation.
  if (map.styleGuide) {
    w.rule();
    writeStyle(w, map.styleGuide);
  }

  // 3. The temperament ring and its lines.
  // Heading and ring move to the next page together, so the heading is never left alone.
  w.ensureSpace(RING_R * 2 + 40);
  w.rule();
  w.block([{ text: "My temperament", size: 14, bold: true, gap: 2 }], 2);
  const top = w.getY();
  drawRing(doc, map, 22 + RING_R, top + RING_R + 6);
  w.setY(top + RING_R * 2 + 16);
  w.block([{ text: temperamentLine(map), size: 11, bold: true, gap: 1 }], 1);
  if (map.light.length > 0) w.block([{ text: `Also a light touch: ${map.light.map((p) => p.label).join(", ")}`, size: 9, muted: true, gap: 0 }], 2);
  if (map.recheck) w.block([{ text: "You chose Balanced and a tendency together. Worth a second look.", size: 9, muted: true, gap: 0 }], 2);
  for (const line of map.headlines) w.block([{ text: `• ${line}`, size: 10, gap: 0 }], 1);
  w.advance(3);

  // 4. Every question, with the choice and the person's own words.
  w.rule();
  w.block([{ text: "My answers, question by question", size: 14, bold: true, gap: 2 }], 3);
  for (const section of map.sections) {
    // The section heading travels with its first question, so it is never left alone at a page end.
    section.cards.forEach((c, idx) => {
      const paras: Para[] = idx === 0 ? [{ text: section.title, size: 12, bold: true, gap: 2 }] : [];
      paras.push({ text: c.title, size: 10, bold: true, gap: 1 });
      if (c.explored) {
        if (c.choice) paras.push({ text: c.choice, size: 11, indent: 4, gap: c.note ? 1 : 3 });
        if (c.note) paras.push({ text: `In my own words: ${c.note}`, size: 11, italic: true, indent: 4, gap: 3 });
      } else {
        paras.push({ text: NOT_EXPLORED, size: 11, muted: true, indent: 4, gap: 3 });
      }
      w.block(paras, 2);
    });
    w.advance(2);
  }

  w.finish("Ultrashift Clarity Lab · Prepared for the participant named above");
  return doc;
}

// Downloads the map with the participant's name, logo and approved summaries.
export async function downloadDiscoveryMapPdf(state: ClarityState): Promise<void> {
  const ctx = await loadPdfContext();
  const now = new Date();
  const doc = buildDiscoveryMapPdf(state, { name: ctx.name, logo: ctx.logo, summaries: ctx.summaries, now });
  doc.save(`discovery-map-${now.toISOString().slice(0, 10)}.pdf`);
}

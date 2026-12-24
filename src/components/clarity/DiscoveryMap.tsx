import { STYLE_GUIDE, STYLE_GUIDE_CREDIT, type PersonalStyleReading, type StyleGuideEntry } from "@/lib/clarity/styleGuide";
import { STYLE_ITEMS } from "@/lib/clarity/personalityAssessment";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NOT_EXPLORED, type DiscoveryMap as Map, type TemperamentPart } from "@/lib/clarity/discoveryMap";
import type { MeaningReading } from "@/lib/clarity/meaningReading";

interface Props {
  map: Map;
}

// The drawing is wider than the ring so the outer names fit inside it at 390px.
const CX = 170; // centre x of the 340 x 300 drawing
const CY = 150; // centre y
const R = 88; // ring radius
const LABEL_R = 124;

// Angle in degrees, measured clockwise from the top.
function point(deg: number, r: number): [number, number] {
  const t = (deg * Math.PI) / 180;
  return [CX + r * Math.sin(t), CY - r * Math.cos(t)];
}

function temperamentSummary(map: Map): string {
  if (map.balanced) return "Balanced: no one tendency stands out more than the others.";
  if (!map.dominant) return "Temperament not explored yet.";
  const second = map.secondary ? ` A second tendency also shows up: ${map.secondary.label}.` : "";
  return `Most natural: ${map.dominant.label}.${second}`;
}

function lightTouchLine(map: Map): string | null {
  if (map.balanced || map.light.length === 0) return null;
  return `A light touch of: ${map.light.map((p) => p.label).join(", ")}. Not measured, just noticed.`;
}

// Four segments in a ring. Dominant is solid, a secondary is a half-tone with a solid edge,
// and the rest are a faint light touch. Balanced fills all four lightly. The names sit outside
// the ring, so colour is never the only signal.
function Ring({ map }: { map: Map }) {
  return (
    <svg
      viewBox="0 0 340 300"
      className="mx-auto w-full max-w-[360px]"
      role="img"
      aria-label={`Temperament ring. ${temperamentSummary(map)}`}
    >
      {map.parts.map((part, i) => {
        const a1 = i * 90;
        const a2 = (i + 1) * 90;
        const [x1, y1] = point(a1, R);
        const [x2, y2] = point(a2, R);
        const d = `M${CX} ${CY} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`;
        const isDominant = map.dominant?.key === part.key;
        const isSecondary = map.secondary?.key === part.key;
        const opacity = isDominant
          ? 0.9
          : map.balanced
            ? 0.35
            : isSecondary
              ? 0.5
              : 0.08;
        const [lx, ly] = point(a1 + 45, LABEL_R);
        const anchor = lx < CX - 6 ? "end" : lx > CX + 6 ? "start" : "middle";
        return (
          <g key={part.key}>
            <path
              d={d}
              style={{ fill: "hsl(var(--primary))", opacity }}
              stroke={isSecondary || isDominant ? "hsl(var(--foreground))" : "hsl(var(--background))"}
              strokeWidth={isSecondary ? 2 : 1.5}
            />
            <text
              x={lx}
              y={ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              fontSize="12"
              fontWeight={isDominant ? 700 : 400}
              style={{ fill: "hsl(var(--foreground))" }}
            >
              {part.label}
            </text>
          </g>
        );
      })}
      <circle cx={CX} cy={CY} r={22} style={{ fill: "hsl(var(--background))" }} stroke="hsl(var(--foreground))" strokeWidth={1} />
      <text x={CX} y={CY} textAnchor="middle" dominantBaseline="middle" fontSize="10" style={{ fill: "hsl(var(--foreground))" }}>
        Me now
      </text>
    </svg>
  );
}

function ListTemperament({ map }: { map: Map }) {
  return (
    <ul className="space-y-3" aria-label="Temperament">
      {map.parts.map((part: TemperamentPart) => {
        const tag = map.dominant?.key === part.key
          ? "Most natural"
          : map.secondary?.key === part.key
            ? "Also shows up"
            : map.light.some((p) => p.key === part.key)
              ? "Light touch"
              : null;
        return (
          <li key={part.key} className="rounded-md border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{part.label}</p>
              {tag && <span className="text-xs text-muted-foreground">{tag}</span>}
            </div>
            <p className="text-sm text-muted-foreground">{part.description}</p>
          </li>
        );
      })}
      {map.balanced && <li className="text-sm">No one tendency stands out more than the others.</li>}
    </ul>
  );
}

function ReadingBlock({ title, reading }: { title: string; reading: MeaningReading }) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      <p>{reading.headline}</p>
      {reading.quotes.map((q, i) => (
        <blockquote key={i} className="border-l-2 pl-3 text-sm text-muted-foreground">
          {q}
        </blockquote>
      ))}
      {reading.gap && <p className="text-sm text-muted-foreground">{reading.gap}</p>}
      <p className="text-sm">
        <span className="font-medium">To bring to your session:</span> {reading.question}
      </p>
    </div>
  );
}

export function DiscoveryMap({ map }: Props) {
  const [view, setView] = useState<"ring" | "list">("ring");
  const light = lightTouchLine(map);

  return (
    <div className="space-y-10">
      <section aria-labelledby="glance-heading" className="rounded-lg border bg-card p-4">
        <h2 id="glance-heading" className="text-base font-semibold mb-2">
          At a glance
        </h2>
        <ul className="space-y-1 text-sm">
          {map.headlines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      {map.meaning && (
        <section aria-labelledby="meaning-heading" className="rounded-lg border bg-card p-4 space-y-6">
          <div>
            <h2 id="meaning-heading" className="text-base font-semibold">
              Your meaning reading
            </h2>
            <p className="text-sm text-muted-foreground">
              Built from your own answers. Quotes are your words, as you wrote them.
            </p>
          </div>
          <ReadingBlock title="Self" reading={map.meaning.self} />
          <ReadingBlock title="Situation" reading={map.meaning.situation} />
          <ReadingBlock title="Strategy" reading={map.meaning.strategy} />
          <ReadingBlock title="Putting it together" reading={map.meaning.combined} />
        </section>
      )}

      <section aria-labelledby="temperament-heading">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 id="temperament-heading" className="text-lg font-semibold">
            Temperament
          </h2>
          <div className="flex gap-2" role="group" aria-label="Choose how to view temperament">
            <Button
              size="sm"
              variant={view === "ring" ? "default" : "outline"}
              aria-pressed={view === "ring"}
              onClick={() => setView("ring")}
              className="min-h-[44px]"
            >
              Ring
            </Button>
            <Button
              size="sm"
              variant={view === "list" ? "default" : "outline"}
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className="min-h-[44px]"
            >
              List
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-2">{temperamentSummary(map)}</p>
        {map.recheck && (
          <p className="text-sm text-muted-foreground mb-2">
            Your first answer was Balanced and you also picked a tendency. Re-answer the temperament question if you want the map to show one choice.
          </p>
        )}
        {light && <p className="text-sm text-muted-foreground mb-4">{light}</p>}
        {view === "ring" ? <Ring map={map} /> : <ListTemperament map={map} />}
        <p className="text-xs text-muted-foreground mt-4">
          A mirror, not a cage. Any tendency can change with time and experience.
        </p>
      </section>

      {map.styleGuide && <StyleGuideBlock reading={map.styleGuide} />}

      {map.sections.map((section) => (
        <section key={section.id} aria-labelledby={`section-${section.id}`}>
          <h2 id={`section-${section.id}`} className="text-lg font-semibold mb-3">
            {section.title}
          </h2>
          {section.reading && (
            <Card className="mb-3">
              <CardContent className="p-4">
                <p className="font-medium">{section.reading.headline}</p>
                {section.reading.quotes.map((q) => (
                  <p key={q} className="text-sm mt-1">“{q}”</p>
                ))}
                <p className="text-sm text-muted-foreground mt-2">{section.reading.question}</p>
              </CardContent>
            </Card>
          )}
          <div className="space-y-3">
            {section.cards.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">
                    {c.tag && <span className="font-medium text-foreground">{c.tag} · </span>}
                    {c.title}
                  </p>
                  {c.explored ? (
                    <>
                      {c.choice && <p className="font-medium">{c.choice}</p>}
                      {c.note && <p className="text-sm mt-1">In my own words: {c.note}</p>}
                    </>
                  ) : (
                    <p className="text-sm italic text-muted-foreground">{NOT_EXPLORED}</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <p className="text-xs text-muted-foreground">
        Clarity Style and Clarity Pattern are inspired by the ideas of William Moulton Marston (behaviour styles)
        and Carl Jung (psychological types). The questions and names are Clarity Lab’s own. This is not an official
        test, and it is not affiliated with The Myers-Briggs Company or Wiley.
      </p>
    </div>
  );
}

type StyleEntryText = Pick<StyleGuideEntry, "meaning" | "inEveryday" | "peopleLikeThis" | "needsFromOthers" | "blindSpot" | "discPointer">;

function StyleGuideEntryText({ entry }: { entry: StyleEntryText }) {
  const rows: { label: string; text: string }[] = [
    { label: "What it means", text: entry.meaning },
    { label: "In everyday life", text: entry.inEveryday },
    { label: "Who tends to have it", text: entry.peopleLikeThis },
    { label: "What helps people with it", text: entry.needsFromOthers },
    { label: "A common trap", text: entry.blindSpot },
    { label: "If you know DISC", text: entry.discPointer },
  ];
  return (
    <dl className="space-y-2 text-sm">
      {rows.map((r) => (
        <div key={r.label}>
          <dt className="font-medium">{r.label}</dt>
          <dd className="text-muted-foreground">{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function StyleGuideBlock({ reading }: { reading: PersonalStyleReading }) {
  const strongest = STYLE_GUIDE[reading.strongest];
  return (
    <section aria-labelledby="style-guide-heading" className="rounded-lg border bg-card p-4 space-y-5">
      <div className="space-y-2">
        <h2 id="style-guide-heading" className="text-base font-semibold">
          What your Clarity Style means
        </h2>
        <p className="text-sm">{reading.lead}</p>
        {reading.mix && <p className="text-sm text-muted-foreground">{reading.mix}</p>}
        {!reading.dialect && (
          <p className="rounded-md bg-muted/60 p-3 text-xs text-muted-foreground">
            You do not have a dialect yet. A dialect shows up when a second style gets at least two picks, so your reading stays on {STYLE_GUIDE[reading.strongest].name} for now.
          </p>
        )}
        {reading.dialect && (
          <div className="rounded-md border p-3 space-y-1">
            <p className="text-sm font-medium">{reading.dialect.title}</p>
            <p className="text-sm text-muted-foreground">{reading.dialect.text}</p>
            {reading.dialect.tied && (
              <p className="text-xs text-muted-foreground">
                Your two styles came out level, so read this as one possible leaning, not the whole picture.
              </p>
            )}
          </div>
        )}
      </div>

      {(reading.picks.length > 0 || reading.notes.length > 0) && (
        <div className="space-y-2 text-sm">
          <p className="font-medium">From your own answers</p>
          {reading.picks.length > 0 && (
            <p className="text-muted-foreground">
              You chose {reading.picks.map((p) => `“${p}”`).join(", ")}.
            </p>
          )}
          {reading.notes.map((n) => (
            <p key={n} className="whitespace-pre-wrap rounded bg-muted/60 p-2 text-muted-foreground">
              In your words: {n}
            </p>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium">{strongest.name}: {strongest.tagline}</p>
        <StyleGuideEntryText entry={strongest} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">The other styles</p>
        {reading.others.map((o) => {
          const entry = STYLE_GUIDE[o.key];
          return (
            <details key={o.key} className="rounded-md border p-3">
              <summary className="cursor-pointer text-sm font-medium min-h-[44px] flex items-center">
                {entry.name}: {entry.tagline}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  {o.picks === 0 ? "not in your picks" : `${o.picks} of ${STYLE_ITEMS.length}`}
                </span>
              </summary>
              <div className="pt-3">
                <StyleGuideEntryText entry={entry} />
              </div>
            </details>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">{STYLE_GUIDE_CREDIT}</p>
    </section>
  );
}

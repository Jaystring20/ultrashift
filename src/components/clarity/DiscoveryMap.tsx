import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NOT_EXPLORED, type DiscoveryMap as Map, type TemperamentPart } from "@/lib/clarity/discoveryMap";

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

// Four segments in a ring. Dominant is filled, a secondary is outlined with a dashed line,
// and balanced fills all four lightly. The names sit outside the ring, so colour is never
// the only signal.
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
        const opacity = isDominant ? 0.9 : map.balanced ? 0.35 : isSecondary ? 0.35 : 0.1;
        const [lx, ly] = point(a1 + 45, LABEL_R);
        const anchor = lx < CX - 6 ? "end" : lx > CX + 6 ? "start" : "middle";
        return (
          <g key={part.key}>
            <path
              d={d}
              style={{ fill: "hsl(var(--primary))", opacity }}
              stroke={isSecondary ? "hsl(var(--foreground))" : "hsl(var(--background))"}
              strokeWidth={isSecondary ? 2.5 : 1.5}
              strokeDasharray={isSecondary ? "5 4" : undefined}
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

export function DiscoveryMap({ map }: Props) {
  const [view, setView] = useState<"ring" | "list">("ring");

  return (
    <div className="space-y-10">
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
        <p className="text-sm text-muted-foreground mb-4">{temperamentSummary(map)}</p>
        {view === "ring" ? <Ring map={map} /> : <ListTemperament map={map} />}
        <p className="text-xs text-muted-foreground mt-4">
          A mirror, not a cage. Any tendency can change with time and experience.
        </p>
      </section>

      {map.sections.map((section) => (
        <section key={section.id} aria-labelledby={`section-${section.id}`}>
          <h2 id={`section-${section.id}`} className="text-lg font-semibold mb-3">
            {section.title}
          </h2>
          <div className="space-y-3">
            {section.cards.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground mb-1">{c.title}</p>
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
    </div>
  );
}

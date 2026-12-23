// The discovery map: a personal view built only from the person's saved Self-discovery
// answers. It is a mirror, not a score. Nothing is ranked, graded or compared.
//
// Reads the live stage keys (frame, personality, snapshot) and the item fields
// `${id}_answer`, `${id}_answer2` (second pick, if any) and `${id}_note` written by the guided assessments.
// Skipped, "not sure" and unanswered items show as "Not explored yet", never as a gap.
//
// Temperament: t1 holds up to two ranked picks (first = most natural, second = also shows up).
// Balanced stands alone. Older answers saved to t1b are read as the second pick when t1 has none.
//
// Clarity Style and Clarity Pattern are our own tools (see personalityAssessment.ts). Their
// results are shown as leanings, never as scores or official types.

import { LENSES } from "@/lib/clarity/stages";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_STAGE_KEY,
  answer2Field,
  answerField,
  joinPickLabels,
  noteField,
  picksOf,
  type AssessmentItem,
} from "@/lib/clarity/assessment";
import {
  BALANCED,
  LEGACY_SECOND_TEMPERAMENT,
  PATTERN_ITEMS,
  PATTERN_LEANINGS,
  PATTERN_NAMES,
  PERSONALITY_ITEMS,
  PERSONALITY_STAGE_KEY,
  STYLE_ITEMS,
  STYLE_NAMES,
} from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";
import { getMeaningReading, type MeaningReadings } from "@/lib/clarity/meaningReading";

export const NOT_EXPLORED = "Not explored yet";

export interface TemperamentPart {
  key: string;
  label: string;
  description: string;
}

export interface DiscoveryCard {
  id: string;
  title: string; // the question, in the person's own frame
  choice: string | null; // option label picked, if any
  note: string | null; // the person's own words, if written
  explored: boolean;
  tag?: string; // a short label for the card, such as the style or pair it belongs to
}

// Per-section reading slot. Unused: the meaning reading is shown through DiscoveryMap.meaning.
export interface MeaningReading {
  headline: string;
  quotes: string[];
  question: string;
}

export interface DiscoverySection {
  id: string;
  title: string;
  cards: DiscoveryCard[];
  reading?: MeaningReading | null;
}

export interface DiscoveryMap {
  parts: TemperamentPart[]; // the four temperaments, in deck order
  dominant: TemperamentPart | null; // most natural, null when not explored or balanced
  balanced: boolean;
  secondary: TemperamentPart | null; // a second tendency, if one was picked
  noSecond: boolean;
  recheck: boolean; // Balanced was saved alongside a tendency (older answers): ask to re-check
  light: TemperamentPart[]; // tendencies not picked: a light touch, not measured
  headlines: string[]; // short lines for the top of the map
  meaning: MeaningReadings | null; // the meaning reading, once Self, Situation and Strategy are complete
  sections: DiscoverySection[];
}

// True when every stage in the Self lens has saved answers.
export function selfLensComplete(state: ClarityState): boolean {
  const self = LENSES.find((l) => l.key === "self");
  return !!self && self.stageKeys.every((k) => Boolean(state.completed[k]));
}

interface Pick {
  key: string | null;
  label: string | null;
  note: string | null;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

function readPick(
  state: ClarityState,
  stageKey: string,
  items: AssessmentItem[],
  id: string,
): Pick {
  const item = items.find((i) => i.id === id);
  const answer = latestValue(state, stageKey, answerField(id));
  const answer2 = latestValue(state, stageKey, answer2Field(id));
  const noteRaw = latestValue(state, stageKey, noteField(id));
  const note = typeof noteRaw === "string" && noteRaw.trim() !== "" ? noteRaw.trim() : null;

  // Up to two picks; both show, joined in order (picksOf drops skip, not sure and written).
  let label: string | null = null;
  let key: string | null = null;
  if (item) {
    const keys = picksOf(item, {
      answer: typeof answer === "string" ? answer : undefined,
      answer2: typeof answer2 === "string" ? answer2 : undefined,
      note: "",
    });
    label = keys.length > 0 ? joinPickLabels(item, keys) : null;
    key = keys[0] ?? null;
  }
  return { key, label, note };
}

function card(id: string, title: string, pick: Pick, tag?: string): DiscoveryCard {
  return {
    id,
    title,
    choice: pick.label,
    note: pick.note,
    explored: pick.label !== null || pick.note !== null,
    tag,
  };
}

function question(items: AssessmentItem[], id: string): string {
  return items.find((i) => i.id === id)?.question ?? id;
}

// Temperament from t1 (ranked picks), with t1b read as the second pick for older answers.
function temperamentOf(state: ClarityState, parts: TemperamentPart[]) {
  const keys = parts.map((p) => p.key);
  const first = str(latestValue(state, PERSONALITY_STAGE_KEY, answerField("t1")));
  const second =
    str(latestValue(state, PERSONALITY_STAGE_KEY, answer2Field("t1"))) ??
    str(latestValue(state, PERSONALITY_STAGE_KEY, answerField(LEGACY_SECOND_TEMPERAMENT)));

  const picks: string[] = [];
  for (const k of [first, second]) {
    if (k && keys.includes(k) && !picks.includes(k)) picks.push(k);
  }

  const balanced = first === BALANCED && picks.length === 0;
  const recheck = first === BALANCED && picks.length > 0;
  const dominant = parts.find((p) => p.key === picks[0]) ?? null;
  const secondary = picks.length > 1 ? (parts.find((p) => p.key === picks[1]) ?? null) : null;
  const light = picks.length > 0 ? parts.filter((p) => !picks.includes(p.key)) : [];
  return { balanced, recheck, dominant, secondary, noSecond: picks.length === 1, light };
}

function temperamentLine(t: ReturnType<typeof temperamentOf>): string {
  if (t.balanced) return "Temperament: balanced. No one tendency stands out more than the others.";
  if (!t.dominant) return "Temperament: not explored yet.";
  const second = t.secondary ? ` Also shows up: ${t.secondary.label}.` : "";
  return `Temperament: most natural ${t.dominant.label}.${second}`;
}

// Clarity Style: each pick adds a point to its style. Ties keep question order.
function styleRanking(state: ClarityState) {
  const tallies = new Map<string, { count: number; first: number }>();
  STYLE_ITEMS.forEach((item, index) => {
    const key = str(latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id)));
    if (!key || !(key in STYLE_NAMES)) return;
    const t = tallies.get(key) ?? { count: 0, first: index };
    t.count += 1;
    tallies.set(key, t);
  });
  return [...tallies.entries()]
    .map(([key, t]) => ({ key, ...t }))
    .sort((a, b) => b.count - a.count || a.first - b.first);
}

function styleLine(ranking: ReturnType<typeof styleRanking>): string {
  if (ranking.length === 0) return "How I work with people: not explored yet.";
  const first = STYLE_NAMES[ranking[0].key].name;
  const second = ranking[1] && ranking[1].count >= 2 ? ` and ${STYLE_NAMES[ranking[1].key].name}` : "";
  return `How I work with people: leans ${first}${second}.`;
}

function patternLine(state: ClarityState): string {
  const parts: string[] = [];
  for (const item of PATTERN_ITEMS) {
    const key = str(latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id)));
    if (!key || !(key in PATTERN_LEANINGS)) continue;
    parts.push(`${PATTERN_NAMES[item.id]}: ${PATTERN_LEANINGS[key]}`);
  }
  if (parts.length === 0) return "How I take in information and decide: not explored yet.";
  return `How I take in information and decide: ${parts.join("; ")}.`;
}

export function buildDiscoveryMap(state: ClarityState): DiscoveryMap {
  // Temperament, from the nature item t1. Balanced is an option, not a tendency.
  const t1 = PERSONALITY_ITEMS.find((i) => i.id === "t1");
  const parts: TemperamentPart[] = (t1?.options ?? [])
    .filter((o) => o.key !== BALANCED)
    .map((o) => ({ key: o.key, label: o.label, description: o.description }));
  const temperament = temperamentOf(state, parts);

  const frame = (id: string) => readPick(state, ASSESSMENT_STAGE_KEY, ASSESSMENT_ITEMS, id);
  const personality = (id: string) => readPick(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS, id);
  const snapshot = (id: string) => readPick(state, SNAPSHOT_STAGE_KEY, SNAPSHOT_ITEMS, id);

  const ranking = styleRanking(state);

  const styleSection: DiscoverySection = {
    id: "style",
    title: "How I work with people",
    cards: STYLE_ITEMS.map((item) => {
      const pick = personality(item.id);
      const tag = pick.key && pick.key in STYLE_NAMES ? STYLE_NAMES[pick.key].name : undefined;
      return card(item.id, item.question, pick, tag);
    }),
    reading: null,
  };

  const patternSection: DiscoverySection = {
    id: "pattern",
    title: "How I take in information and decide",
    cards: PATTERN_ITEMS.map((item) =>
      card(item.id, item.question, personality(item.id), PATTERN_NAMES[item.id]),
    ),
    reading: null,
  };

  const sections: DiscoverySection[] = [
    styleSection,
    patternSection,
    {
      id: "decide",
      title: "How I decide",
      cards: [
        card("q1", question(ASSESSMENT_ITEMS, "q1"), frame("q1")),
        card("q8", question(ASSESSMENT_ITEMS, "q8"), frame("q8")),
      ],
      reading: null,
    },
    {
      id: "pushes",
      title: "What pushes my choices",
      cards: [card("q3", question(ASSESSMENT_ITEMS, "q3"), frame("q3"))],
      reading: null,
    },
    {
      id: "story",
      title: "My story",
      cards: [
        card("t2", question(PERSONALITY_ITEMS, "t2"), personality("t2")),
        card("t3", question(PERSONALITY_ITEMS, "t3"), personality("t3")),
      ],
      reading: null,
    },
    {
      id: "strengths",
      title: "What I notice",
      cards: [
        card("s4", question(SNAPSHOT_ITEMS, "s4"), snapshot("s4")),
        card("s6", question(SNAPSHOT_ITEMS, "s6"), snapshot("s6")),
      ],
      reading: null,
    },
    {
      id: "growth",
      title: "Where I am curious to grow",
      cards: [
        card("s5", question(SNAPSHOT_ITEMS, "s5"), snapshot("s5")),
        card("q4", question(ASSESSMENT_ITEMS, "q4"), frame("q4")),
      ],
      reading: null,
    },
    {
      id: "openings",
      title: "Openings I could act on",
      cards: [
        card("s7", question(SNAPSHOT_ITEMS, "s7"), snapshot("s7")),
        card("q7", question(ASSESSMENT_ITEMS, "q7"), frame("q7")),
      ],
      reading: null,
    },
  ];

  return {
    parts,
    dominant: temperament.dominant,
    balanced: temperament.balanced,
    secondary: temperament.secondary,
    noSecond: temperament.noSecond,
    recheck: temperament.recheck,
    light: temperament.light,
    headlines: [temperamentLine(temperament), styleLine(ranking), patternLine(state)],
    meaning: getMeaningReading(state),
    sections,
  };
}

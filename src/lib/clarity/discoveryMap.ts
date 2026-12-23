// The discovery map: a personal view built only from the person's saved Self-discovery
// answers. It is a mirror, not a score. Nothing is ranked, graded or compared.
//
// Reads the live stage keys (frame, personality, snapshot) and the item fields
// `${id}_answer`, `${id}_answer2` (second pick, if any) and `${id}_note` written by the guided assessments.
// Skipped, "not sure" and unanswered items show as "Not explored yet", never as a gap.

import { LENSES } from "@/lib/clarity/stages";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_STAGE_KEY,
  NOT_SURE,
  SKIPPED,
  WRITTEN,
  answer2Field,
  answerField,
  joinPickLabels,
  noteField,
  picksOf,
  type AssessmentItem,
} from "@/lib/clarity/assessment";
import { PERSONALITY_ITEMS, PERSONALITY_STAGE_KEY, BALANCED, NONE } from "@/lib/clarity/personalityAssessment";
import { SNAPSHOT_ITEMS, SNAPSHOT_STAGE_KEY } from "@/lib/clarity/snapshotAssessment";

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
}

export interface DiscoverySection {
  id: string;
  title: string;
  cards: DiscoveryCard[];
}

export interface DiscoveryMap {
  parts: TemperamentPart[]; // the four temperaments, in deck order
  dominant: TemperamentPart | null; // most natural, null when not explored or balanced
  balanced: boolean;
  secondary: TemperamentPart | null; // a second tendency, if one was picked
  noSecond: boolean;
  sections: DiscoverySection[];
}

// True when every stage in the Self lens has saved answers.
export function selfLensComplete(state: ClarityState): boolean {
  const self = LENSES.find((l) => l.key === "self");
  return !!self && self.stageKeys.every((k) => Boolean(state.completed[k]));
}

interface Pick {
  label: string | null;
  note: string | null;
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
  if (item) {
    const keys = picksOf(item, {
      answer: typeof answer === "string" ? answer : undefined,
      answer2: typeof answer2 === "string" ? answer2 : undefined,
      note: "",
    });
    label = keys.length > 0 ? joinPickLabels(item, keys) : null;
  }
  return { label, note };
}

function card(id: string, title: string, pick: Pick): DiscoveryCard {
  return {
    id,
    title,
    choice: pick.label,
    note: pick.note,
    explored: pick.label !== null || pick.note !== null,
  };
}

function question(items: AssessmentItem[], id: string): string {
  return items.find((i) => i.id === id)?.question ?? id;
}

export function buildDiscoveryMap(state: ClarityState): DiscoveryMap {
  // Temperament, from the nature items (t1 dominant, t1b secondary).
  const t1 = PERSONALITY_ITEMS.find((i) => i.id === "t1");
  const parts: TemperamentPart[] = (t1?.options ?? [])
    .filter((o) => o.key !== BALANCED)
    .map((o) => ({ key: o.key, label: o.label, description: o.description }));

  const domRaw = latestValue(state, PERSONALITY_STAGE_KEY, answerField("t1"));
  const secRaw = latestValue(state, PERSONALITY_STAGE_KEY, answerField("t1b"));
  const balanced = domRaw === BALANCED;
  const dominant = parts.find((p) => p.key === domRaw) ?? null;
  const noSecond = secRaw === NONE;
  const secondary = parts.find((p) => p.key === secRaw && p.key !== domRaw) ?? null;

  const frame = (id: string) => readPick(state, ASSESSMENT_STAGE_KEY, ASSESSMENT_ITEMS, id);
  const personality = (id: string) => readPick(state, PERSONALITY_STAGE_KEY, PERSONALITY_ITEMS, id);
  const snapshot = (id: string) => readPick(state, SNAPSHOT_STAGE_KEY, SNAPSHOT_ITEMS, id);

  const sections: DiscoverySection[] = [
    {
      id: "decide",
      title: "How I decide",
      cards: [
        card("q1", question(ASSESSMENT_ITEMS, "q1"), frame("q1")),
        card("q8", question(ASSESSMENT_ITEMS, "q8"), frame("q8")),
      ],
    },
    {
      id: "pushes",
      title: "What pushes my choices",
      cards: [card("q3", question(ASSESSMENT_ITEMS, "q3"), frame("q3"))],
    },
    {
      id: "story",
      title: "My story",
      cards: [
        card("t2", question(PERSONALITY_ITEMS, "t2"), personality("t2")),
        card("t3", question(PERSONALITY_ITEMS, "t3"), personality("t3")),
      ],
    },
    {
      id: "strengths",
      title: "What I notice",
      cards: [
        card("s4", question(SNAPSHOT_ITEMS, "s4"), snapshot("s4")),
        card("s6", question(SNAPSHOT_ITEMS, "s6"), snapshot("s6")),
      ],
    },
    {
      id: "growth",
      title: "Where I am curious to grow",
      cards: [
        card("s5", question(SNAPSHOT_ITEMS, "s5"), snapshot("s5")),
        card("q4", question(ASSESSMENT_ITEMS, "q4"), frame("q4")),
      ],
    },
    {
      id: "openings",
      title: "Openings I could act on",
      cards: [
        card("s7", question(SNAPSHOT_ITEMS, "s7"), snapshot("s7")),
        card("q7", question(ASSESSMENT_ITEMS, "q7"), frame("q7")),
      ],
    },
  ];

  return { parts, dominant, balanced, secondary, noSecond, sections };
}

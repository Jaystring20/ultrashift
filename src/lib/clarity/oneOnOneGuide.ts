// The lead coach's guide for the one-on-one. It builds on what the page already shows (the
// discovery map and the facilitator notes), and adds what the coach needs to run the session:
//   - a profile line, from the discovery map's headlines (not repeated elsewhere)
//   - the key answers from each stage
//   - where the answers agree, or pull against each other (fixed rules, no AI)
//   - questions that quote this person's own words
//   - the commitment, and the full Momentum answers, kept out of the way
// Reads saved answers only. No database change, and nothing here needs the AI summary.
import { buildDiscoveryMap } from "@/lib/clarity/discoveryMap";
import { itemRow, type FacilitatorRow } from "@/lib/clarity/facilitatorView";
import { MOMENTUM_ITEMS } from "@/lib/clarity/momentumAssessment";
import type { ClarityState } from "@/lib/clarity/store";

export interface KeyAnswerLens {
  lens: string;
  title: string;
  rows: FacilitatorRow[];
}

export interface CoachGuide {
  profile: string[]; // short lines from the discovery map
  keyAnswers: KeyAnswerLens[];
  tensions: string[]; // where the answers agree or pull against each other
  questions: string[]; // questions that quote the person's words
  commitment: FacilitatorRow[];
  allMomentum: FacilitatorRow[];
}

const KEY_ITEMS: { lens: string; title: string; items: { stageKey: string; id: string }[] }[] = [
  {
    lens: "self",
    title: "Self",
    items: [
      { stageKey: "frame", id: "q1" },
      { stageKey: "frame", id: "q2" },
      { stageKey: "personality", id: "t1" },
    ],
  },
  { lens: "situation", title: "Situation", items: [{ stageKey: "situation", id: "l1" }, { stageKey: "situation", id: "l2" }, { stageKey: "situation", id: "l8" }] },
  { lens: "strategy", title: "Strategy", items: [{ stageKey: "strategy", id: "g1" }, { stageKey: "strategy", id: "g2" }, { stageKey: "strategy", id: "g3" }, { stageKey: "strategy", id: "g5" }] },
];

const COMMITMENT_IDS = ["ex5_next_move", "ex5_seven_day", "ex5_support", "ex5_review_date"];

function row(state: ClarityState, stageKey: string, id: string): FacilitatorRow | null {
  return itemRow(state, stageKey, id);
}

// The person's own words for a row: their note when they wrote one, otherwise the answer label.
function words(r: FacilitatorRow | null): string | null {
  if (!r || r.status !== "answered") return null;
  if (r.note && r.note.trim() !== "") return r.note.trim();
  return r.answer && r.answer !== "Written in own words" ? r.answer : null;
}

// Quotes stay short. A long note is asked about without quoting it, so the question reads well.
function quote(s: string | null, ask: string): string {
  return s && s.length <= 120 ? `${ask} "${s}"` : ask;
}

// The answer label only, for picks. Null when skipped, not sure or not answered.
function pick(r: FacilitatorRow | null): string | null {
  return r && r.status === "answered" && r.answer && r.answer !== "Written in own words" ? r.answer : null;
}

export function oneOnOneGuide(state: ClarityState): CoachGuide {
  const map = buildDiscoveryMap(state);
  const profile = [...map.headlines];

  const keyAnswers: KeyAnswerLens[] = KEY_ITEMS.map((l) => ({
    lens: l.lens,
    title: l.title,
    rows: l.items.flatMap((i) => {
      const r = row(state, i.stageKey, i.id);
      return r ? [r] : [];
    }),
  }));

  const clarityLevel = row(state, "situation", "l1");
  const insightFit = row(state, "momentum", "m1");
  const stuck = row(state, "strategy", "g2");
  const firstMove = row(state, "momentum", "ex5_next_move");
  const dominant = map.dominant?.label ?? null;

  // Fixed rules. Each one only fires when both answers are saved.
  const tensions: string[] = [];
  if (pick(clarityLevel) === "Very clear" && pick(insightFit) === "Not really") {
    tensions.push("Situation feels clear, but the combined insight does not fit. Ask what the reading missed.");
  }
  if (pick(stuck) === "Stuck" && firstMove && firstMove.status === "answered" && /48 hours/i.test(firstMove.answer ?? "")) {
    tensions.push("They say they are stuck, but plan a first move within 48 hours. Ask whether that is realistic.");
  }

  // Questions that quote the person. Each one is asked only when the answer exists.
  const questions: string[] = [];
  const q1 = words(row(state, "frame", "q1"));
  if (q1) questions.push(`${quote(q1, "When a decision feels heavy, you said you")} What did that look like this week?`);
  const cause = pick(row(state, "situation", "l2"));
  if (cause) questions.push(`You named the cause as "${cause}". What would the facts say?`);
  const year = pick(row(state, "strategy", "g1"));
  if (year) questions.push(`In a year, you want "${year}". What would you see first?`);
  const assumption = words(row(state, "momentum", "ex2_assumptions"));
  if (assumption) questions.push(`${quote(assumption, "You are assuming")} What would prove that wrong?`);
  const next48 = words(row(state, "momentum", "ex5_next_move"));
  if (next48) questions.push(`${quote(next48, "Your first move is")} What could get in the way in the next 48 hours?`);
  if (dominant) questions.push(`Your most natural way is ${dominant.toLowerCase()}. Where did that help you most this month?`);
  if (questions.length === 0) questions.push("Ask what they most want to change, in their own words.");

  const commitment = COMMITMENT_IDS.flatMap((id) => {
    const r = row(state, "momentum", id);
    return r ? [r] : [];
  });

  const allMomentum = MOMENTUM_ITEMS.flatMap((item) => {
    const r = row(state, "momentum", item.id);
    return r ? [r] : [];
  });

  return { profile, keyAnswers, tensions, questions, commitment, allMomentum };
}

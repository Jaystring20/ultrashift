// Progress for the three parts of the personality step (Temperament, Clarity Style, Clarity Pattern).
// A part is complete when every one of its questions has an answer: a pick, Skip, Not sure or written words.
// Parts read the same stage entries as before, so no database change is needed.

import { answerField } from "@/lib/clarity/assessment";
import { PERSONALITY_PARTS, PERSONALITY_STAGE_KEY, type PersonalityPart } from "@/lib/clarity/personalityAssessment";
import { latestValue, type ClarityState } from "@/lib/clarity/store";

export interface PartProgress {
  part: PersonalityPart;
  done: number;
  total: number;
  complete: boolean;
}

export function partProgress(state: ClarityState, part: PersonalityPart): PartProgress {
  const done = part.items.filter(
    (item) => latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id)) !== undefined,
  ).length;
  const total = part.items.length;
  return { part, done, total, complete: done === total };
}

export function allPartProgress(state: ClarityState): PartProgress[] {
  return PERSONALITY_PARTS.map((part) => partProgress(state, part));
}

// Parts that still have unanswered questions, in order. Empty when the whole step is answered.
export function pendingParts(state: ClarityState): PartProgress[] {
  return allPartProgress(state).filter((p) => !p.complete);
}

// The part to open when no part is asked for: the first one not yet complete, else the last.
export function firstOpenPart(state: ClarityState): PersonalityPart {
  const open = pendingParts(state)[0];
  return open ? open.part : PERSONALITY_PARTS[PERSONALITY_PARTS.length - 1];
}

export function partByKey(key: string | null): PersonalityPart | undefined {
  return PERSONALITY_PARTS.find((p) => p.key === key);
}

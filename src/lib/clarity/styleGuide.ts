// What each Clarity Style means, and a personal reading built from the person's own answers.
//
// Clarity Style is our own tool. Its four styles are inspired by William Moulton Marston's ideas,
// which later became the DISC framework. The DISC comparison here is a plain, approximate
// pointer for people who already know DISC. It is not the DISC assessment and not an official result.
//
// The wording below is for Elijah to review. Keep each style's text the same length and tone.

import { answerField, noteField } from "@/lib/clarity/assessment";
import { latestValue, type ClarityState } from "@/lib/clarity/store";
import { PERSONALITY_STAGE_KEY, STYLE_ITEMS, STYLE_NAMES } from "@/lib/clarity/personalityAssessment";

export interface StyleGuideEntry {
  key: string;
  name: string;
  tagline: string; // the short description from STYLE_NAMES
  meaning: string; // what the style is about, in plain words
  inEveryday: string; // how it shows up at home, at work and in groups
  peopleLikeThis: string; // who tends to have this style
  needsFromOthers: string; // what helps people with this style
  blindSpot: string; // the common trap, said kindly
  discPointer: string; // approximate pointer to the DISC letter
}

export const STYLE_GUIDE: Record<string, StyleGuideEntry> = {
  drive: {
    key: "drive",
    name: "Drive",
    tagline: STYLE_NAMES.drive.description,
    meaning: "You move toward results. You like clear goals, quick decisions and progress people can see.",
    inEveryday:
      "You step in when things stall. You set the deadline, pick the option and say what happens next.",
    peopleLikeThis:
      "Often the one who gets a group unstuck: the team lead who wants a decision today, or the friend who books the venue.",
    needsFromOthers: "Short, direct answers and room to act. Give the facts first, then the detail.",
    blindSpot:
      "Decisions can come before everyone has spoken, and slower people can feel run over.",
    discPointer: "Closest to the D (Dominance) in DISC.",
  },
  spark: {
    key: "spark",
    name: "Spark",
    tagline: STYLE_NAMES.spark.description,
    meaning: "You move toward people and ideas. You like energy, shared excitement and bringing others in.",
    inEveryday:
      "You rally the group, make the plan feel worth doing and keep people talking until the answer comes out.",
    peopleLikeThis:
      "The one who makes a meeting come alive, or the friend who gets everyone to the party on time.",
    needsFromOthers: "Recognition, a little room to explore, and people who respond to ideas and not only to rules.",
    blindSpot:
      "Follow-through and small details can get left behind, and promises can run ahead of what the team can deliver.",
    discPointer: "Closest to the I (Influence) in DISC.",
  },
  steady: {
    key: "steady",
    name: "Steady",
    tagline: STYLE_NAMES.steady.description,
    meaning: "You move at a steady pace. You value trust, patience and making sure everyone can keep up.",
    inEveryday:
      "You keep the group calm, back whoever is leading and finish what you start, even when it is slow.",
    peopleLikeThis:
      "The colleague everyone can count on, or the parent who keeps the household steady through a busy week.",
    needsFromOthers: "Notice before a change, a clear reason for it, and time to adjust.",
    blindSpot:
      "Necessary conflict can be avoided, and an old way of doing things can be kept longer than it should be.",
    discPointer: "Closest to the S (Steadiness) in DISC.",
  },
  precise: {
    key: "precise",
    name: "Precise",
    tagline: STYLE_NAMES.precise.description,
    meaning: "You move toward accuracy. You value quality, clear standards and choices you can explain.",
    inEveryday:
      "You check the numbers, set the standard and notice what others miss, then make sure the work is right before it goes out.",
    peopleLikeThis:
      "The one who reads the contract twice, or the team member who keeps the records right.",
    needsFromOthers: "Clear information, time to think, and respect for the process.",
    blindSpot:
      "Waiting for every detail can slow things down, and quick workers can feel judged.",
    discPointer: "Closest to the C (Conscientiousness) in DISC.",
  },
};

export const STYLE_GUIDE_CREDIT =
  "Inspired by William Moulton Marston's ideas about four everyday styles, which later became the DISC framework. A Clarity Lab tool, not the official DISC assessment.";

export interface StyleRank {
  key: string;
  count: number;
  first: number;
}

// Each pick adds a point to its style. Ties keep question order.
export function styleRanking(state: ClarityState): StyleRank[] {
  const tallies = new Map<string, { count: number; first: number }>();
  STYLE_ITEMS.forEach((item, index) => {
    const key = latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id));
    if (typeof key !== "string" || !(key in STYLE_NAMES)) return;
    const t = tallies.get(key) ?? { count: 0, first: index };
    t.count += 1;
    tallies.set(key, t);
  });
  return [...tallies.entries()]
    .map(([key, t]) => ({ key, ...t }))
    .sort((a, b) => b.count - a.count || a.first - b.first);
}

export interface PersonalStyleReading {
  strongest: string; // key of the strongest style
  lead: string; // what the strongest style means for this person
  mix: string | null; // how a second style shows up, or the tie
  picks: string[]; // the options they chose that point to the strongest style, in their words
  notes: string[]; // their own notes on those picks, as written
  others: { key: string; name: string; picks: number; meaning: string }[];
}

// Null when no style has been picked yet.
export function personalStyleReading(state: ClarityState): PersonalStyleReading | null {
  const ranking = styleRanking(state);
  if (ranking.length === 0) return null;

  const top = ranking[0];
  const entry = STYLE_GUIDE[top.key];
  const second = ranking[1];

  let mix: string | null = null;
  if (second && second.count >= 2) {
    const other = STYLE_GUIDE[second.key];
    mix =
      second.count === top.count
        ? `${entry.name} and ${other.name} are level for you. You will likely move between them, depending on the people and the situation.`
        : `${other.name} also shows up for you. You will often blend the two: ${other.meaning.charAt(0).toLowerCase()}${other.meaning.slice(1)}`;
  }

  const picks: string[] = [];
  const notes: string[] = [];
  for (const item of STYLE_ITEMS) {
    const key = latestValue(state, PERSONALITY_STAGE_KEY, answerField(item.id));
    if (key !== top.key) continue;
    const label = item.options.find((o) => o.key === key)?.label;
    if (label) picks.push(label);
    const note = latestValue(state, PERSONALITY_STAGE_KEY, noteField(item.id));
    if (typeof note === "string" && note.trim() !== "") notes.push(note.trim());
  }

  const others = ranking
    .slice(1)
    .map((r) => ({ key: r.key, name: STYLE_GUIDE[r.key].name, picks: r.count, meaning: STYLE_GUIDE[r.key].meaning }));
  for (const key of Object.keys(STYLE_GUIDE)) {
    if (!ranking.some((r) => r.key === key)) {
      others.push({ key, name: STYLE_GUIDE[key].name, picks: 0, meaning: STYLE_GUIDE[key].meaning });
    }
  }

  return {
    strongest: top.key,
    lead: `Your strongest style is ${entry.name}. ${entry.meaning}`,
    mix,
    picks,
    notes,
    others,
  };
}

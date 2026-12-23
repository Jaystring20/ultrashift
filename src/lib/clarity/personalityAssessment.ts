// Step 3 (Personality: the patterns that make you you) as a guided assessment.
//
// Storage: same as the Frame assessment, under the "personality" stage key.
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure" / "written" (open prompt)
//   `${id}_note`    optional own words from the guided prompt
// Nature (3a) is one item with up to two ranked picks: t1_answer is the most natural
// tendency, t1_answer2 the one that also shows up. Balanced stands alone.
// The older second-tendency item (t1b) is no longer asked. Its saved answers are still read
// as the second pick when t1_answer2 is empty (see LEGACY_SECOND_TEMPERAMENT).
// Nurture (3b) asks about life experience, separately from nature.
// Self-concept (3c) is an optional open prompt with no options.
// Clarity Style (six everyday scenarios) and Clarity Pattern (four pairs) are written by
// Clarity Lab. They are inspired by the ideas of William Moulton Marston and Carl Jung and
// are not official tests. Their keys are our own.
// Old plain-text fields from the earlier form (temperament, experience, ...) stay in
// the database as they were; this flow does not read them.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const PERSONALITY_STAGE_KEY = "personality";

export const NONE = "none";
export const BALANCED = "balanced";
export const LEGACY_SECOND_TEMPERAMENT = "t1b";

const TEMPERAMENT_CHIPS = ["energy", "calm", "focus", "care for detail", "quick reactions", "patience"];

const TEMPERAMENT_OPTIONS = [
  {
    key: "sanguine",
    label: "Sanguine",
    description: "I bring energy and warmth to people, and I start things with enthusiasm.",
  },
  {
    key: "choleric",
    label: "Choleric",
    description: "I take charge of goals, and I want things decided and moving.",
  },
  {
    key: "melancholy",
    label: "Melancholy",
    description: "I notice detail and meaning, and I like to think things through carefully.",
  },
  {
    key: "phlegmatic",
    label: "Phlegmatic",
    description: "I stay calm and steady, and I listen well before I respond.",
  },
];

const CORE_ITEMS: AssessmentItem[] = [
  {
    id: "t1",
    question: "Which tendencies feel most natural to me?",
    help: "The most natural one first. Balanced stands alone.",
    maxPicks: 2,
    exclusive: [BALANCED],
    options: [
      ...TEMPERAMENT_OPTIONS,
      {
        key: BALANCED,
        label: "Balanced",
        description: "No one of these fits me more than the others.",
      },
    ],
    prompt: {
      starter: "The tendency I notice most in myself is",
      chips: TEMPERAMENT_CHIPS,
    },
  },
  {
    id: "t2",
    question: "What in my story still shapes how I respond?",
    help: "Think of one experience. You choose how much to share.",
    options: [
      {
        key: "growing_up",
        label: "Growing up or family",
        description: "The home I grew up in still shapes my reactions.",
      },
      {
        key: "school_work",
        label: "School or early work",
        description: "How I was taught or treated early on still shows up.",
      },
      {
        key: "relationships",
        label: "Relationships",
        description: "A close relationship taught me what to expect.",
      },
      {
        key: "loss_change",
        label: "A loss or change",
        description: "A loss or big change still affects how I act.",
      },
      {
        key: "hard_experience",
        label: "A hard or harmful experience",
        description: "Something hard happened, and I adapted to survive it.",
      },
      {
        key: "culture_faith",
        label: "Culture or faith community",
        description: "The values and expectations around me still guide me.",
      },
      {
        key: "something_else",
        label: "Something else",
        description: "My story does not fit these.",
      },
    ],
    prompt: {
      starter: "What I learned then that still shapes me is",
      chips: ["to stay quiet", "to be careful", "to keep going", "to ask for help", "to protect others"],
    },
  },
  {
    id: "t3",
    question: "What beliefs do I carry about myself?",
    help: "Optional. Write as much or as little as feels true.",
    options: [],
    prompt: {
      starter: "The belief I hear most about myself is",
      chips: ["I am capable", "I am too much", "I am behind", "I am kind", "I am still learning"],
    },
  },
];

// Clarity Style: how I work with people. Six everyday scenarios, one pick each.
// Each option belongs to one style, in this order: drive, spark, steady, precise.
export const STYLE_NAMES: Record<string, { name: string; description: string }> = {
  drive: { name: "Drive", description: "Decides and acts" },
  spark: { name: "Spark", description: "Connects and inspires" },
  steady: { name: "Steady", description: "Calm and dependable" },
  precise: { name: "Precise", description: "Careful and thorough" },
};

const STYLE_CHIPS = ["take charge", "bring people in", "keep things calm", "check the details"];

function styleItem(id: string, question: string, answers: [string, string, string, string]): AssessmentItem {
  const keys = ["drive", "spark", "steady", "precise"];
  return {
    id,
    question,
    options: keys.map((key, i) => ({ key, label: answers[i], description: "" })),
    prompt: { starter: "What I would actually do is", chips: STYLE_CHIPS },
  };
}

export const STYLE_ITEMS: AssessmentItem[] = [
  styleItem(
    "cs1",
    "Your family group chat is planning a surprise birthday for your aunt. What do you do first?",
    [
      "Pick the date and venue, and send the plan today",
      "Send a voice note to get everyone excited",
      "Ask who is free and keep the plan calm",
      "Start a shared sheet with who pays what",
    ],
  ),
  styleItem(
    "cs2",
    "Traffic has stopped on the Third Mainland Bridge, and your passenger is worried about being late. What do you do?",
    [
      "Take the next exit and find a way round",
      "Tell a story to keep everyone relaxed",
      "Stay patient and reassure them",
      "Check the route and give an exact arrival time",
    ],
  ),
  styleItem(
    "cs3",
    "Tomato prices jump at the market. What do you do?",
    [
      "Bargain hard and decide quickly",
      "Chat with the trader about what else is fresh",
      "Buy from your usual seller, who has always been fair",
      "Compare three stalls before buying",
    ],
  ),
  styleItem(
    "cs4",
    "Your study group needs someone to lead. What do you do?",
    [
      "Step up and hand out tasks",
      "Rally the group with ideas",
      "Back whoever leads and keep things steady",
      "Set the standard and check the work",
    ],
  ),
  styleItem(
    "cs5",
    "NEPA cuts the light in the middle of your work. What do you do?",
    [
      "Switch to a backup plan at once",
      "Message friends with the update",
      "Wait calmly and finish what you can",
      "Save your work and note what to fix",
    ],
  ),
  styleItem(
    "cs6",
    "A friend is upset about a decision you disagree with. What do you do?",
    [
      "Say plainly what you think",
      "Lighten the mood and look for common ground",
      "Listen first and give it time",
      "Go through the facts together",
    ],
  ),
];

// Clarity Pattern: how I take in information and decide. Four pairs, one pick each.
// "It depends" is the balanced answer for a pair.
export const PATTERN_NAMES: Record<string, string> = {
  cp1: "Energy",
  cp2: "Detail",
  cp3: "Choice",
  cp4: "Pace",
};

export const PATTERN_LEANINGS: Record<string, string> = {
  outward: "Outward",
  inward: "Inward",
  concrete: "Concrete",
  big_picture: "Big picture",
  head: "Head",
  heart: "Heart",
  planned: "Planned",
  open: "Open",
  [BALANCED]: "Balanced",
};

const PATTERN_CHIPS = ["energy", "focus", "care", "flexibility"];

export const PATTERN_ITEMS: AssessmentItem[] = [
  {
    id: "cp1",
    question: "After a long week, what restores you?",
    options: [
      { key: "outward", label: "Friends, a call or a lively evening", description: "" },
      { key: "inward", label: "A quiet evening on my own", description: "" },
      { key: BALANCED, label: "It depends", description: "" },
    ],
    prompt: { starter: "What helps me most is", chips: PATTERN_CHIPS },
  },
  {
    id: "cp2",
    question: "When you learn a new job, what helps most?",
    options: [
      { key: "concrete", label: "Step by step, with real examples", description: "" },
      { key: "big_picture", label: "The big picture first, then the detail", description: "" },
      { key: BALANCED, label: "It depends", description: "" },
    ],
    prompt: { starter: "What helps me most is", chips: PATTERN_CHIPS },
  },
  {
    id: "cp3",
    question: "A friend asks for a loan you can only partly afford. What do you weigh most?",
    options: [
      { key: "head", label: "What it costs us both, logically", description: "" },
      { key: "heart", label: "How the friendship and their family will feel", description: "" },
      { key: BALANCED, label: "It depends", description: "" },
    ],
    prompt: { starter: "The thing I would look at first is", chips: PATTERN_CHIPS },
  },
  {
    id: "cp4",
    question: "You are planning a trip from Abuja to Lagos. How do you go about it?",
    options: [
      { key: "planned", label: "Book and plan weeks ahead", description: "" },
      { key: "open", label: "Decide on the day, based on how I feel", description: "" },
      { key: BALANCED, label: "It depends", description: "" },
    ],
    prompt: { starter: "What I usually do is", chips: PATTERN_CHIPS },
  },
];

// Everything the personality stage asks, in order. Items are plain data, so wording can be
// edited here without touching the flow or the map.
export const PERSONALITY_ITEMS: AssessmentItem[] = [...CORE_ITEMS, ...STYLE_ITEMS, ...PATTERN_ITEMS];

// The personality step is asked in three parts, one after another. Each part has its own
// headline, a short intro that says what it shows and what inspired it, and its own progress.
// The part keys are stable: they appear in the URL (?part=style) and in the map.
export interface PersonalityPart {
  key: "temperament" | "style" | "pattern";
  title: string; // the headline, and the name used on the map, the PDF and the admin page
  intro: string;
  duration: string;
  items: AssessmentItem[];
}

export const PERSONALITY_PARTS: PersonalityPart[] = [
  {
    key: "temperament",
    title: "Temperament",
    intro:
      "Which tendencies feel natural to you, and what in your story still shapes how you respond. Inspired by the classic four temperaments, an old model rather than a scientific test.",
    duration: "About 3 minutes",
    items: CORE_ITEMS,
  },
  {
    key: "style",
    title: "Clarity Style",
    intro:
      "How you tend to work with people, in six everyday situations. Inspired by the ideas of William Moulton Marston. A Clarity Lab tool, not an official test.",
    duration: "About 4 minutes",
    items: STYLE_ITEMS,
  },
  {
    key: "pattern",
    title: "Clarity Pattern",
    intro:
      "How you take in information and make choices, in four pairs. Inspired by Carl Jung's psychological types. A Clarity Lab tool, not an official test.",
    duration: "About 2 minutes",
    items: PATTERN_ITEMS,
  },
];

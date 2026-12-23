// Step 3 (Personality: the patterns that make you you) as a guided assessment.
//
// Storage: same as the Frame assessment, under the "personality" stage key.
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure" / "written" (open prompt)
//   `${id}_note`    optional own words from the guided prompt
// Nature (3a) is two items: a dominant pick and an optional secondary pick.
// Nurture (3b) asks about life experience, separately from nature.
// Self-concept (3c) is an optional open prompt with no options.
// Old plain-text fields from the earlier form (temperament, experience, ...) stay in
// the database as they were; this flow does not read them.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const PERSONALITY_STAGE_KEY = "personality";

export const NONE = "none";
export const BALANCED = "balanced";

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

export const PERSONALITY_ITEMS: AssessmentItem[] = [
  {
    id: "t1",
    question: "Which tendency feels most natural to me?",
    help: "Pick the one that fits most days. Balanced is a fine answer too.",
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
    id: "t1b",
    question: "Is there a second tendency that also shows up in me?",
    help: "Optional. Pick one, or choose no second one.",
    options: [
      ...TEMPERAMENT_OPTIONS,
      {
        key: NONE,
        label: "No second one",
        description: "One tendency covers it for me.",
      },
    ],
    prompt: {
      starter: "A second tendency that also shows up is",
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

// Step 6 (Personal Strategy Map: Clarity of Strategy) as a guided assessment.
//
// Storage: same as the other guided assessments, under the "strategy" stage key.
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure"
//   `${id}_note`    optional own words from the guided prompt
// Old textarea fields from the earlier Strategy worksheet (bigger_picture, gap, ...)
// stay in the database as they were; this flow does not read them.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const STRATEGY_STAGE_KEY = "strategy";

export const STRATEGY_ITEMS: AssessmentItem[] = [
  {
    id: "g1",
    question: "Where do you want to be in a year?",
    help: "Pick the closest direction. You can make it more specific in the note.",
    options: [
      { key: "new_role", label: "In a new role or income", description: "Earning or working differently." },
      { key: "skill", label: "With a new skill", description: "Able to do something I cannot do yet." },
      { key: "stable", label: "More stable", description: "A steadier life, money or health." },
      { key: "relationship", label: "Closer to people that matter", description: "Stronger time and care with others." },
    ],
    prompt: {
      starter: "In a year, I want to be able to say",
      chips: ["I started", "I finished", "I felt steady", "I earned more", "I kept my word"],
    },
  },
  {
    id: "g2",
    question: "Where are you today, in one honest word?",
    help: "Choose the word that fits best, not the one you wish were true.",
    options: [
      { key: "stuck", label: "Stuck", description: "Moving very little right now." },
      { key: "rebuilding", label: "Rebuilding", description: "Starting again from a hard point." },
      { key: "moving", label: "Moving", description: "Making steady progress." },
      { key: "ready", label: "Ready", description: "Able to take a bigger step now." },
    ],
    prompt: {
      starter: "Honestly, today I am",
      chips: ["tired", "hopeful", "uncertain", "making progress", "waiting"],
    },
  },
  {
    id: "g3",
    question: "What stands in the way of the gap?",
    help: "Resources, time or obstacles. Name the one that would hurt most if ignored.",
    options: [
      { key: "resources", label: "Resources", description: "Money, tools or people I lack." },
      { key: "time", label: "Time", description: "Not enough hours to do it properly." },
      { key: "skill", label: "A skill I do not yet have", description: "Something I need to learn first." },
      { key: "obstacle", label: "An obstacle I can name", description: "A specific thing that blocks me." },
    ],
    prompt: {
      starter: "The gap I need to close first is",
      chips: ["a budget", "a mentor", "a free afternoon", "a course", "a clear rule"],
    },
  },
  {
    id: "g4",
    question: "When will you reach your first milestone?",
    help: "Choose the timing that feels real. Put the date in your note.",
    options: [
      { key: "two_weeks", label: "Within two weeks", description: "A very small, fast first step." },
      { key: "one_month", label: "Within a month", description: "One clear result I can show." },
      { key: "three_months", label: "Within three months", description: "A step that needs some planning." },
      { key: "not_sure_date", label: "I am not sure yet", description: "I will set a date after reflecting." },
    ],
    prompt: {
      starter: "My first milestone is",
      chips: ["a draft", "a call booked", "a list finished", "a payment made", "a result shared"],
    },
  },
  {
    id: "g5",
    question: "Who will review your progress with you?",
    help: "Name a reviewer and a review date in your note. Pick up to two types of reviewer here.",
    options: [
      { key: "partner", label: "A partner or friend", description: "Someone who knows me well." },
      { key: "mentor", label: "A mentor or coach", description: "Someone who has done this before." },
      { key: "facilitator", label: "My facilitator", description: "The lead facilitator for my session." },
      { key: "self", label: "Myself, on a fixed day", description: "A weekly self-review I will keep." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "I will review it with",
      chips: ["on Friday", "every two weeks", "by the end of the month", "on my calendar"],
    },
  },
  {
    id: "g6",
    question: "What is the one step you will take in the next seven days?",
    help: "Make it small enough to finish this week.",
    options: [
      { key: "call", label: "Make a call or message", description: "Reach out to someone who can help." },
      { key: "write", label: "Write something down", description: "A plan, list or draft." },
      { key: "learn", label: "Learn one thing", description: "A short lesson, article or session." },
      { key: "decide", label: "Make one decision", description: "Choose a direction and commit to it." },
    ],
    prompt: {
      starter: "This week I will",
      chips: ["book it", "send it", "finish it", "write it down", "ask for help"],
    },
  },
];

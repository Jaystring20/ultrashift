// Step 4 (Self Snapshot) as a guided assessment.
//
// Storage: same as the Frame and Personality assessments, under the "snapshot" stage key.
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure"
//   `${id}_note`    optional own words from the guided prompt
// Old textarea fields from the earlier Snapshot form (personality, values, ...) stay in
// the database as they were; this flow does not read them.
// Each item shows its instruction on its own screen, so no separate guide is needed.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const SNAPSHOT_STAGE_KEY = "snapshot";

export const SNAPSHOT_ITEMS: AssessmentItem[] = [
  {
    id: "s1",
    question: "Which way of going about things feels most like you?",
    help: "Pick the one closest to you on most days. Skip or Not sure is fine.",
    options: [
      { key: "steady", label: "Steady and planned", description: "I like a clear plan and a steady pace." },
      { key: "energetic", label: "Energetic and spontaneous", description: "I like momentum and room to adapt." },
      { key: "thoughtful", label: "Careful and thoughtful", description: "I like to understand things before I act." },
      { key: "direct", label: "Direct and decisive", description: "I like to name the goal and move toward it." },
    ],
    prompt: {
      starter: "The way I go about things is best described as",
      chips: ["calm", "curious", "practical", "warm", "focused"],
    },
  },
  {
    id: "s2",
    question: "Which value sits closest to the top of your list?",
    help: "Choose up to two you would protect first. You can rank the rest later.",
    options: [
      { key: "family_care", label: "Family and care", description: "The people I love come first." },
      { key: "growth", label: "Growth and learning", description: "I want to keep getting better." },
      { key: "integrity", label: "Integrity and fairness", description: "What is right matters most to me." },
      { key: "security", label: "Security and stability", description: "I want a firm footing for myself and others." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "The value I would refuse to give up is",
      chips: ["honesty", "time with family", "learning", "fairness", "peace"],
    },
  },
  {
    id: "s3",
    question: "What has shaped how you decide most?",
    help: "Think of one experience. Share as much or as little as you like.",
    options: [
      { key: "hard_season", label: "A hard season", description: "Something difficult taught me how to decide." },
      { key: "mentor", label: "A mentor or role model", description: "Someone I looked up to set the example." },
      { key: "setback", label: "A setback", description: "A setback taught me to take more care." },
      { key: "success", label: "A success that set a standard", description: "One good result shaped what I aim for." },
    ],
    prompt: {
      starter: "What I took from that is",
      chips: ["to slow down", "to trust myself", "to ask early", "to keep going", "to choose carefully"],
    },
  },
  {
    id: "s4",
    question: "What do people come to you for?",
    help: "Think about what friends, family or colleagues ask you for.",
    options: [
      { key: "listening", label: "Listening", description: "People feel heard when they talk with me." },
      { key: "ideas", label: "Ideas and planning", description: "People bring me problems to shape up." },
      { key: "practical", label: "Practical help", description: "I am the one who gets things done." },
      { key: "making_work", label: "Making things work", description: "I can find a way when things stall." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "Something people often ask me for is",
      chips: ["advice", "a plan", "a second opinion", "a hand", "a steady presence"],
    },
  },
  {
    id: "s5",
    question: "Where do you feel stretched or stuck?",
    help: "Pick the spot where effort feels heaviest. This is only a noticing exercise.",
    options: [
      { key: "starting", label: "Starting things", description: "The first step is the hardest part for me." },
      { key: "finishing", label: "Finishing things", description: "I lose energy before the end." },
      { key: "asking", label: "Asking for help", description: "I would rather manage alone for longer." },
      { key: "saying_no", label: "Saying no", description: "I take on more than I planned." },
    ],
    prompt: {
      starter: "When I feel stretched, what helps me most is",
      chips: ["a short break", "a clear next step", "a friend", "a list", "less on my plate"],
    },
  },
  {
    id: "s6",
    question: "What is working in your favour right now?",
    help: "Pick the one that helps you most at the moment.",
    options: [
      { key: "skills", label: "Skills and experience", description: "I know how to do things that matter." },
      { key: "relationships", label: "Relationships", description: "People around me are on my side." },
      { key: "time", label: "Time", description: "I have some room in my week." },
      { key: "resources", label: "Money or resources", description: "I have something to work with." },
    ],
    prompt: {
      starter: "The thing that helps me most right now is",
      chips: ["my health", "my network", "my routine", "my savings", "my experience"],
    },
  },
  {
    id: "s7",
    question: "Which opening could you act on in the next year?",
    help: "Choose the one that feels closest to possible. You can change it later.",
    options: [
      { key: "learning", label: "Learning something new", description: "A course, skill or qualification." },
      { key: "role", label: "A new role or income", description: "A different job, project or way to earn." },
      { key: "relationship", label: "A stronger relationship", description: "Time and care with someone that matters." },
      { key: "health", label: "Better health or routine", description: "A steadier body, sleep or daily rhythm." },
    ],
    prompt: {
      starter: "The first step I could take this year is",
      chips: ["a small start", "one call", "a class", "a booked date", "a clear goal"],
    },
  },
];

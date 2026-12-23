// Step 5 (Locate yourself: Clarity of Situation) as a guided assessment.
//
// Storage: same as the other guided assessments, under the "situation" stage key.
//   `${id}_answer`  the option key picked, or "skipped" / "not_sure"
//   `${id}_note`    optional own words from the guided prompt
// Old textarea fields from the earlier Situation worksheet (position_rating, true_cause, ...)
// stay in the database as they were; this flow does not read them.

import { AssessmentItem } from "@/lib/clarity/assessment";

export const SITUATION_STAGE_KEY = "situation";

export const SITUATION_ITEMS: AssessmentItem[] = [
  {
    id: "l1",
    question: "How clear is your situation right now?",
    help: "Be honest. Very unclear is a useful answer too.",
    options: [
      { key: "very_unclear", label: "Very unclear", description: "I cannot yet say what is going on." },
      { key: "partly_clear", label: "Partly clear", description: "I see some of it, but not all." },
      { key: "mostly_clear", label: "Mostly clear", description: "I can see most of what is going on." },
      { key: "very_clear", label: "Very clear", description: "I can name it plainly and with evidence." },
    ],
    prompt: {
      starter: "The reason I rate it that way is",
      chips: ["too much noise", "missing facts", "many moving parts", "I have seen this before"],
    },
  },
  {
    id: "l2",
    question: "What do you think is causing the problem?",
    help: "Your first explanation, the one you already believe. We check it next.",
    options: [
      { key: "people", label: "Other people", description: "Someone else's choices or behaviour." },
      { key: "circumstances", label: "Circumstances", description: "Timing, money, or things outside my control." },
      { key: "myself", label: "Myself", description: "My own habits, choices or blind spots." },
      { key: "system", label: "The way things are set up", description: "Rules, process or structure." },
    ],
    prompt: {
      starter: "What I believe is happening is",
      chips: ["a lack of time", "unclear roles", "a missing skill", "bad timing", "no clear goal"],
    },
  },
  {
    id: "l3",
    question: "What does the evidence actually show?",
    help: "Look for facts you can check, not feelings. Skip if you need more time.",
    options: [
      { key: "data_confirms", label: "The evidence backs my explanation", description: "What I can check supports it." },
      { key: "data_partly", label: "Partly", description: "Some facts fit, some do not." },
      { key: "data_differs", label: "It points somewhere else", description: "The facts suggest a different cause." },
      { key: "no_data", label: "I have not checked yet", description: "I need to gather facts first." },
    ],
    prompt: {
      starter: "A fact I can check is",
      chips: ["a date", "a number", "a message", "a result", "what someone said"],
    },
  },
  {
    id: "l4",
    question: "Which lens says the most about this situation?",
    help: "Four lenses: You, Time, Resources and Other actors. Pick the one that matters most now.",
    options: [
      { key: "you", label: "You", description: "Your energy, skills and choices." },
      { key: "time", label: "Time", description: "Deadlines, seasons and how long things take." },
      { key: "resources", label: "Resources", description: "Money, tools, space and support." },
      { key: "other_actors", label: "Other actors", description: "What other people and organisations do." },
    ],
    prompt: {
      starter: "The lens that matters most is shaped by",
      chips: ["my energy", "a deadline", "a budget", "a decision-maker", "a partner"],
    },
  },
  {
    id: "l5",
    question: "Which value must this decision protect?",
    help: "Start from the value you ranked in your Self Snapshot.",
    options: [
      { key: "family_care", label: "Family and care", description: "The people I love come first." },
      { key: "growth", label: "Growth and learning", description: "I want to keep getting better." },
      { key: "integrity", label: "Integrity and fairness", description: "What is right matters most to me." },
      { key: "security", label: "Security and stability", description: "I need a firm footing." },
    ],
    maxPicks: 2,
    prompt: {
      starter: "I must not give up",
      chips: ["my health", "my name", "my family time", "my independence", "my peace"],
    },
  },
  {
    id: "l6",
    question: "What sits underneath the true cause?",
    help: "Keep asking why until you reach something you can work with.",
    options: [
      { key: "habit", label: "A habit or pattern", description: "Something I do again and again." },
      { key: "belief", label: "A belief", description: "A story I tell myself about what is possible." },
      { key: "gap_skill", label: "A gap in skill or knowledge", description: "Something I have not yet learned." },
      { key: "gap_support", label: "A gap in support", description: "Something I need from other people." },
    ],
    prompt: {
      starter: "Underneath that is",
      chips: ["fear of failing", "a habit of waiting", "no one to ask", "too little rest"],
    },
  },
  {
    id: "l7",
    question: "Which kind of option is most realistic for you now?",
    help: "Realistic means you could start it within the next few weeks.",
    options: [
      { key: "small_step", label: "A small step", description: "One change I can test quickly." },
      { key: "new_plan", label: "A new plan", description: "A set of steps over a few months." },
      { key: "ask_for_help", label: "Getting support", description: "Asking someone to help or advise me." },
      { key: "bigger_change", label: "A bigger change", description: "A change that needs planning and money." },
    ],
    prompt: {
      starter: "One option I could realistically take is",
      chips: ["a short trial", "a conversation", "a booked session", "a written plan", "a pause"],
    },
  },
  {
    id: "l8",
    question: "What limits your choices right now?",
    help: "Money, time, people, rules, health or commitments. Name the biggest one.",
    options: [
      { key: "money", label: "Money", description: "I cannot spend more than I have." },
      { key: "time", label: "Time", description: "My week is already full." },
      { key: "people", label: "People", description: "Other people's needs or consent shape my choices." },
      { key: "health_rules", label: "Health or rules", description: "My health, or a rule I must follow." },
    ],
    prompt: {
      starter: "The constraint that bites most is",
      chips: ["savings", "work hours", "a family duty", "a contract", "my energy"],
    },
  },
];

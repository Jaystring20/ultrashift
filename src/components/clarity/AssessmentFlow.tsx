import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import {
  AnswerPatch,
  AssessmentItem,
  Answers,
  ItemAnswer,
  NOT_SURE,
  SKIPPED,
  WRITTEN,
  appendChip,
  isAnswered,
  picksOf,
  standOut,
  togglePickKeys,
} from "@/lib/clarity/assessment";

// Pure UI for the guided assessment. Saving is handled by the parent through onSave,
// so this component can be rendered with any data (the page or a test harness).

export type SaveState = "idle" | "saving" | "saved" | "retry";

export interface AssessmentFlowProps {
  kicker: string;
  title: string;
  intro: string;
  items: AssessmentItem[];
  initialAnswers: Answers;
  onSave: (itemId: string, patch: AnswerPatch) => Promise<void>;
  onFinish: () => Promise<void>;
  onLeaveForNow: () => void;
  // true: no opening card. Starts at the first open question and shows the intro on it.
  inlineGuide?: boolean;
  // Shown before the count, e.g. "Clarity Style" gives "Clarity Style · 2 of 6".
  progressLabel?: string;
  // Button text on the closing card. Defaults to "Continue".
  finishLabel?: string;
  // What the opening card says about length. Defaults to "About 10 minutes".
  durationLabel?: string;
}

const NOTE_DEBOUNCE_MS = 800;
const RETRY_MS = 5000;
const NOTE_MAX = 600;

export default function AssessmentFlow({
  kicker,
  title,
  intro,
  items,
  initialAnswers,
  onSave,
  onFinish,
  onLeaveForNow,
  inlineGuide = false,
  progressLabel,
  finishLabel = "Continue",
  durationLabel = "About 10 minutes",
}: AssessmentFlowProps) {
  const n = items.length;
  const hasProgress = items.some((it) => isAnswered(initialAnswers[it.id]?.answer));

  // -1 is the intro card, 0..n-1 are questions, n is the closing card.
  // With inlineGuide there is no intro card, so the first screen is the first open question.
  const [step, setStep] = useState(() => {
    if (!inlineGuide) return -1;
    const firstOpen = items.findIndex((it) => !isAnswered(initialAnswers[it.id]?.answer));
    return firstOpen === -1 ? n : firstOpen;
  });
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const answersRef = useRef<Answers>(initialAnswers);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [finishing, setFinishing] = useState(false);
  const [finishFailed, setFinishFailed] = useState<"unsaved" | "failed" | null>(null);

  // Changes not yet saved. A failed save stays here and is retried by the next save.
  const dirty = useRef<Record<string, AnswerPatch>>({});
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Saves run one after another, so a flush waits for an earlier one still in progress.
  const flushChain = useRef<Promise<boolean>>(Promise.resolve(true));
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Writes started and not yet finished (or timed out). Used to warn before leaving the page.
  const inFlight = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const current = step >= 0 && step < n ? items[step] : null;
  const currentAnswer: ItemAnswer | undefined = current ? answers[current.id] : undefined;

  // Leaving the page (or the step) must not drop an answer that has not been saved yet.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (inFlight.current > 0 || Object.keys(dirty.current).length > 0) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (noteTimer.current) clearTimeout(noteTimer.current);
      if (retryTimer.current) clearTimeout(retryTimer.current);
      // Keep trying in the background for anything still unsaved.
      if (Object.keys(dirty.current).length > 0) void flush();
    };
    // flush only uses refs, so the handlers from the first render are enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setItem = (id: string, patch: Partial<ItemAnswer>) => {
    const prev = answersRef.current[id] ?? { note: "" };
    const next: ItemAnswer = { ...prev, ...patch };
    answersRef.current = { ...answersRef.current, [id]: next };
    setAnswers(answersRef.current);
    return next;
  };

  const persist = async (id: string, patch: AnswerPatch) => {
    inFlight.current += 1;
    try {
      await onSave(id, patch);
      return true;
    } catch {
      return false;
    } finally {
      inFlight.current -= 1;
    }
  };

  // Tries the unsaved answers again on its own, so a save that was stuck does not wait for the next tap.
  const scheduleRetry = () => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    retryTimer.current = setTimeout(() => {
      retryTimer.current = null;
      void flush(true);
    }, RETRY_MS);
  };

  const doFlush = async (isRetry: boolean): Promise<boolean> => {
    if (noteTimer.current) {
      clearTimeout(noteTimer.current);
      noteTimer.current = null;
    }
    const entries = Object.entries(dirty.current);
    if (entries.length === 0) return true;
    // A background retry keeps the "Not saved yet" line until it succeeds, instead of flashing "Saving".
    if (!isRetry) setSaveState("saving");
    dirty.current = {};
    let allSaved = true;
    for (const [id, patch] of entries) {
      const ok = await persist(id, patch);
      if (!ok) {
        allSaved = false;
        dirty.current[id] = { ...patch, ...dirty.current[id] };
      }
    }
    setSaveState(allSaved ? "saved" : "retry");
    if (allSaved) {
      if (retryTimer.current) clearTimeout(retryTimer.current);
      retryTimer.current = null;
    } else {
      scheduleRetry();
    }
    return allSaved;
  };

  // Saves everything not yet saved. Resolves true only when all of it has been saved.
  const flush = (isRetry = false): Promise<boolean> => {
    const run = flushChain.current.then(() => doFlush(isRetry));
    flushChain.current = run.catch(() => false);
    return run;
  };

  const markDirty = (id: string, patch: AnswerPatch) => {
    dirty.current[id] = { ...dirty.current[id], ...patch };
  };

  const saveChoice = async (next: Partial<ItemAnswer>) => {
    if (!current) return false;
    setItem(current.id, next);
    markDirty(current.id, next);
    return flush();
  };

  // One pick (or Skip / Not sure). Two-pick items clear the second pick at the same time.
  const choose = async (key: string) => {
    if (!current) return false;
    return saveChoice(current.maxPicks === 2 ? { answer: key, answer2: "" } : { answer: key });
  };

  // Two-pick items: tapping a chosen option takes it back, and a third pick is refused.
  const togglePick = (key: string) => {
    if (!current) return;
    const picks = picksOf(current, answersRef.current[current.id]);
    const nextPicks = togglePickKeys(current, picks, key);
    if (nextPicks.join("|") === picks.join("|")) return;
    void saveChoice({ answer: nextPicks[0] ?? "", answer2: nextPicks[1] ?? "" });
  };

  const onNoteChange = (text: string) => {
    if (!current) return;
    const id = current.id;
    setItem(id, { note: text });
    markDirty(id, { note: text });
    if (noteTimer.current) clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => {
      void flush();
    }, NOTE_DEBOUNCE_MS);
  };

  const addChip = (chip: string) => {
    if (!current) return;
    const base = answersRef.current[current.id]?.note ?? "";
    onNoteChange(appendChip(base, chip));
    textareaRef.current?.focus();
  };

  const goBack = async () => {
    if (!(await flush())) return;
    setStep((s) => s - 1);
  };

  // Open prompts (no options) move on once the person has written something.
  const isOpenItem = (item: AssessmentItem | null) => item !== null && item.options.length === 0;

  const goNext = async () => {
    if (!current) return;
    if (isOpenItem(current)) {
      if (!currentAnswer || currentAnswer.note.trim() === "") return;
      if (currentAnswer.answer !== WRITTEN && !(await choose(WRITTEN))) return;
    } else if (!isAnswered(currentAnswer?.answer)) {
      return;
    }
    if (!(await flush())) return;
    setStep((s) => s + 1);
  };

  const passOn = async (key: typeof SKIPPED | typeof NOT_SURE) => {
    if (!current) return;
    if (!(await choose(key))) return;
    setStep((s) => s + 1);
  };

  const onOptionKey = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = current?.options.length ?? 0;
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (index + 1) % count;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (index - 1 + count) % count;
    if (next === null || !current) return;
    e.preventDefault();
    optionRefs.current[next]?.focus();
    // Two-pick items only move focus; a choice needs Space or Enter, so arrowing never adds a pick.
    if (current.maxPicks !== 2) void choose(current.options[next].key);
  };

  const start = () => {
    const firstOpen = items.findIndex((it) => !isAnswered(answersRef.current[it.id]?.answer));
    setStep(firstOpen === -1 ? n : firstOpen);
  };

  const finish = async () => {
    setFinishing(true);
    setFinishFailed(null);
    // Nothing is marked done while an answer is still unsaved.
    if (!(await flush())) {
      setFinishFailed("unsaved");
      setFinishing(false);
      return;
    }
    try {
      await onFinish();
    } catch {
      setFinishFailed("failed");
      setFinishing(false);
    }
  };

  const saveLine =
    saveState === "saving"
      ? "Saving"
      : saveState === "saved"
        ? "Saved"
        : saveState === "retry"
          ? "Not saved yet. Your answer is still here, so try again in a moment."
          : "";

  // Intro card
  if (step === -1) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-10 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          {kicker}
        </p>
        <h1 className="text-3xl sm:text-4xl mb-4">{title}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed mb-6">{intro}</p>
        <ul className="text-sm text-muted-foreground space-y-1 mb-8">
          <li>{durationLabel}</li>
          <li>Nothing here is graded, and there are no wrong answers</li>
          <li>Your answers save as you go, so you can come back later</li>
        </ul>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            onClick={start}
            className="rounded-full min-h-[44px] px-6 hover:scale-100 active:scale-100"
          >
            {hasProgress ? "Continue where you left off" : "Begin"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={onLeaveForNow}
            className="rounded-full min-h-[44px] px-4"
          >
            Come back later
          </Button>
        </div>
      </div>
    );
  }

  // Closing card
  if (step === n) {
    const lines = standOut(items, answers, 3);
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-10 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          {kicker}
        </p>
        <h1 className="text-3xl sm:text-4xl mb-4">What stood out</h1>
        {lines.length > 0 ? (
          <>
            <p className="text-muted-foreground leading-relaxed mb-6">
              A few things you chose or wrote. These are your words, nothing is scored,
              and you can change any answer later.
            </p>
            <ul className="space-y-4 mb-8">
              {lines.map((line) => (
                <li
                  key={line.itemId}
                  className="rounded-lg border bg-card p-5 shadow-sm"
                >
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                    {line.question}
                  </p>
                  <p className="text-lg">You chose “{line.choice}”</p>
                  {line.words && (
                    <p className="mt-2 text-muted-foreground italic">“{line.words}”</p>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-muted-foreground leading-relaxed mb-8">
            You have not answered these yet, and that is completely fine. Your
            dashboard keeps whatever you have saved, so you can come back at any time.
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            onClick={finish}
            disabled={finishing}
            className="rounded-full min-h-[44px] px-6 hover:scale-100 active:scale-100"
          >
            {finishLabel}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setStep(n - 1)}
            className="rounded-full min-h-[44px] px-4"
          >
            Back to the questions
          </Button>
        </div>
        {finishFailed && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {finishFailed === "unsaved"
              ? "Some answers are not saved yet. They are still here, and we will keep trying. Try again in a moment."
              : "Could not continue just yet. Your answers are saved, so try again in a moment."}
          </p>
        )}
      </div>
    );
  }

  // Question screen
  if (!current) return null;
  const selected = currentAnswer?.answer;
  const note = currentAnswer?.note ?? "";
  const openItem = isOpenItem(current);
  const canNext = openItem ? note.trim() !== "" : isAnswered(selected);
  const selectedIndex = current ? current.options.findIndex((o) => o.key === selected) : -1;
  const multi = current.maxPicks === 2;
  const picks = multi ? picksOf(current, currentAnswer) : [];

  return (
    <div className="mx-auto w-full max-w-xl px-5 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-8">
        {step === 0 && inlineGuide ? (
          <span aria-hidden="true" />
        ) : (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {step === 0 ? "Intro" : "Back"}
          </button>
        )}
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {progressLabel ? `${progressLabel} · ` : ""}{step + 1} of {n}
        </p>
      </div>

      {inlineGuide && step === 0 && (
        <p className="text-muted-foreground mb-8 leading-relaxed">{intro}</p>
      )}

      <h1 className="text-2xl sm:text-3xl leading-snug mb-2">{current.question}</h1>
      {current.help && (
        <p className="text-muted-foreground mb-6">{current.help}</p>
      )}
      {!current.help && <div className="mb-6" />}

      {!openItem && multi && (
        <p className="text-sm text-muted-foreground mb-3" aria-live="polite">
          {picks.length === 0
            ? "Pick up to two. Nothing chosen yet."
            : current.exclusive?.includes(picks[0])
              ? "That one stands alone. Tap it again to clear it."
              : picks.length === 1
                ? "Pick up to two. One chosen, you can add one more."
                : "Two chosen. Tap one to take it back."}
        </p>
      )}

      {!openItem && multi && (
      <div
        role="group"
        aria-label={current.question}
        className="grid gap-3 mb-8"
      >
        {current.options.map((opt, i) => {
          const isPicked = picks.includes(opt.key);
          // A standalone option (Balanced) is always tappable: it replaces the picks.
          const standalone = current.exclusive?.includes(opt.key) ?? false;
          const atLimit = picks.length >= 2 && !isPicked && !standalone;
          return (
            <button
              key={opt.key}
              ref={(el) => (optionRefs.current[i] = el)}
              type="button"
              aria-pressed={isPicked}
              disabled={atLimit}
              onClick={() => togglePick(opt.key)}
              onKeyDown={(e) => onOptionKey(e, i)}
              className={`min-h-[44px] w-full rounded-2xl border px-5 py-4 text-left transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                isPicked
                  ? "border-foreground bg-card shadow-sm"
                  : "border-border bg-card/60 hover:border-foreground/40"
              }`}
            >
              <span className="block font-medium">{opt.label}</span>
              <span className="block text-sm text-muted-foreground mt-1">
                {opt.description}
              </span>
            </button>
          );
        })}
      </div>
      )}

      {!openItem && !multi && (
      <div
        role="radiogroup"
        aria-label={current.question}
        className="grid gap-3 mb-8"
      >
        {current.options.map((opt, i) => {
          const isSelected = opt.key === selected;
          const roving = selectedIndex >= 0 ? i === selectedIndex : i === 0;
          return (
            <button
              key={opt.key}
              ref={(el) => (optionRefs.current[i] = el)}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={roving ? 0 : -1}
              onClick={() => void choose(opt.key)}
              onKeyDown={(e) => onOptionKey(e, i)}
              className={`min-h-[44px] w-full rounded-2xl border px-5 py-4 text-left transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                isSelected
                  ? "border-foreground bg-card shadow-sm"
                  : "border-border bg-card/60 hover:border-foreground/40"
              }`}
            >
              <span className="block font-medium">{opt.label}</span>
              <span className="block text-sm text-muted-foreground mt-1">
                {opt.description}
              </span>
            </button>
          );
        })}
      </div>
      )}

      <div className="rounded-2xl border bg-card p-5 mb-8">
        <label htmlFor={`${current.id}-note`} className="block text-sm font-medium mb-1">
          {openItem
            ? "Write in your own words"
            : multi
              ? "Something else, in your own words, if it helps"
              : "Finish the sentence, if it helps"}
        </label>
        <p className="text-sm text-muted-foreground mb-3">
          {current.prompt.starter}
        </p>
        <Textarea
          id={`${current.id}-note`}
          ref={textareaRef}
          rows={3}
          maxLength={NOTE_MAX}
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder="Write as much or as little as feels true"
          className="bg-background"
        />
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Word suggestions">
          {current.prompt.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => addChip(chip)}
              className="min-h-[44px] rounded-full border bg-background px-4 text-sm hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => passOn(SKIPPED)}
            className="rounded-full min-h-[44px] px-5"
          >
            Skip
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => passOn(NOT_SURE)}
            className="rounded-full min-h-[44px] px-5"
          >
            Not sure
          </Button>
        </div>
        <Button
          type="button"
          onClick={goNext}
          disabled={!canNext}
          className="rounded-full min-h-[44px] px-6 hover:scale-100 active:scale-100"
        >
          {step === n - 1 ? "See what stood out" : "Next"}
        </Button>
      </div>

      <div role="status" className="mt-4 min-h-[1.25rem] text-sm text-muted-foreground">
        {!canNext
          ? openItem
            ? "Write a few words, or use Skip or Not sure."
            : multi
              ? "Pick one or two, or use Skip or Not sure."
              : "Pick the one closest to you, or use Skip or Not sure."
          : saveLine}
      </div>

      {inlineGuide && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onLeaveForNow}
            className="min-h-[44px] px-4 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Come back later
          </button>
        </div>
      )}
    </div>
  );
}

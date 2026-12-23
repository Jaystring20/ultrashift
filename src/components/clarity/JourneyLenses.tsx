import { Progress } from "@/components/ui/progress";
import { LENSES } from "@/lib/clarity/stages";

interface Props {
  completed: Record<string, string>;
}

// The three lenses as a path, each with a progress bar that updates as stages complete.
export function JourneyLenses({ completed }: Props) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3 mb-10" aria-label="Your journey">
      {LENSES.map((lens) => {
        const done = lens.stageKeys.filter((k) => completed[k]).length;
        const pct = Math.round((done / lens.stageKeys.length) * 100);
        return (
          <li key={lens.key} className="rounded-lg border p-4">
            <p className="text-sm font-semibold">{lens.label}</p>
            <p className="text-xs text-muted-foreground mb-3">
              {done} of {lens.stageKeys.length} complete
            </p>
            <Progress value={pct} aria-label={`${lens.label} progress`} />
          </li>
        );
      })}
    </ol>
  );
}

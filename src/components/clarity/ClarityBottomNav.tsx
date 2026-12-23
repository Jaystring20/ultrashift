import { Link, useLocation } from "react-router-dom";
import { Compass, PenLine, CalendarDays, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  nextStageKey: string | null;
}

// Four destinations, as in the PRD. Sessions arrives in Phase 2, so it is shown but inactive.
export function ClarityBottomNav({ nextStageKey }: Props) {
  const { pathname } = useLocation();
  const onJourney = pathname === "/clarity-lab/dashboard";
  const onWorksheet = pathname.startsWith("/clarity-lab/dashboard/");

  const item =
    "flex flex-1 flex-col items-center gap-1 py-2 text-xs min-h-[44px] justify-center";

  return (
    <nav
      aria-label="Clarity Lab"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background sm:hidden"
    >
      <ul className="flex">
        <li className="flex-1">
          <Link to="/clarity-lab/dashboard" className={cn(item, onJourney && "text-primary font-semibold")}>
            <Compass className="h-5 w-5" aria-hidden="true" />
            Journey
          </Link>
        </li>
        <li className="flex-1">
          <Link
            to={nextStageKey ? `/clarity-lab/dashboard/${nextStageKey}` : "/clarity-lab/dashboard"}
            className={cn(item, onWorksheet && "text-primary font-semibold")}
          >
            <PenLine className="h-5 w-5" aria-hidden="true" />
            Worksheet
          </Link>
        </li>
        <li className="flex-1">
          <span aria-disabled="true" className={cn(item, "text-muted-foreground opacity-60")}>
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            Sessions
          </span>
        </li>
        <li className="flex-1">
          <Link to="/clarity-lab/dashboard#badges" className={item}>
            <User className="h-5 w-5" aria-hidden="true" />
            Me
          </Link>
        </li>
      </ul>
    </nav>
  );
}

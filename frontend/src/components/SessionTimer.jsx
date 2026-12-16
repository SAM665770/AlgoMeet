import { useEffect, useRef, useState } from "react";
import { TimerIcon } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

const WARN_AT_MS = 5 * 60 * 1000;

const format = (ms) => {
  const total = Math.floor(Math.abs(ms) / 1000);
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

// ! counts down from when the partner joined. clockOffset (server time minus
// ! this computer's time) keeps both people's timers the same even if a laptop
// ! clock is off. At zero it only shows "Time's up": the host decides when to end.
function SessionTimer({ startedAt, durationMinutes, clockOffset = 0 }) {
  const [now, setNow] = useState(() => Date.now() + clockOffset);
  const warned = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now() + clockOffset), 1000);
    return () => clearInterval(interval);
  }, [clockOffset]);

  const remaining = startedAt
    ? new Date(startedAt).getTime() + durationMinutes * 60 * 1000 - now
    : null;

  useEffect(() => {
    if (remaining !== null && remaining > 0 && remaining <= WARN_AT_MS && !warned.current) {
      warned.current = true;
      toast("5 minutes left in this session", { icon: "⏳" });
    }
  }, [remaining]);

  if (remaining === null) {
    return (
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <TimerIcon className="size-4" />
        {durationMinutes} min · starts when your partner joins
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold tabular-nums",
        remaining <= 0
          ? "bg-destructive/15 text-destructive"
          : remaining <= WARN_AT_MS
            ? "bg-amber-500/15 text-amber-500"
            : "bg-muted text-foreground",
      )}
      title={`${durationMinutes}-minute session`}
    >
      <TimerIcon className="size-4" />
      {remaining <= 0 ? `Time's up +${format(remaining)}` : format(remaining)}
    </span>
  );
}

export default SessionTimer;

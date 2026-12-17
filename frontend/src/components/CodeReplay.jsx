import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react";
import { LANGUAGE_CONFIG } from "@/data/problems";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";

const STEP_MS = 600; // ? one snapshot per step at 1x
const SPEEDS = [1, 2, 4];

const elapsed = (from, to) => {
  const total = Math.max(0, Math.round((new Date(to) - new Date(from)) / 1000));
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

// ! plays back how the code was written: every saved snapshot, in time order,
// ! with who typed it and when (relative to the first edit)
function CodeReplay({ snapshots, names = {} }) {
  const { theme } = useTheme();
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const last = snapshots.length - 1;
  // ? playing stops by itself at the last snapshot
  const playing = isPlaying && index < last;

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setIndex((i) => Math.min(i + 1, last)),
      STEP_MS / speed,
    );
    return () => clearInterval(timer);
  }, [playing, speed, last]);

  if (snapshots.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No code was written in this session, so there is nothing to replay.
      </p>
    );
  }

  const current = snapshots[Math.min(index, last)];
  // ? one snapshot back or forward, to read the code change by change
  const step = (delta) => {
    setIsPlaying(false);
    setIndex((i) => Math.min(Math.max(i + delta, 0), last));
  };

  const togglePlay = () => {
    if (playing) {
      setIsPlaying(false);
      return;
    }
    if (index >= last) setIndex(0); // ? play again from the start
    setIsPlaying(true);
  };

  return (
    <div className="flex-1 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground">
          <span className="font-medium text-foreground">
            {names[current.author] || "Someone"}
          </span>{" "}
          · {LANGUAGE_CONFIG[current.language]?.name || current.language} · +
          {elapsed(snapshots[0].at, current.at)}
        </span>
        <span className="text-muted-foreground tabular-nums">
          Step {index + 1} / {snapshots.length}
        </span>
      </div>

      {/* ? at least 20rem; taller when the report card has room to fill */}
      <div className="flex-1 min-h-80 rounded-md overflow-hidden border border-border">
        <Editor
          height="100%"
          language={LANGUAGE_CONFIG[current.language]?.monacoLang || "plaintext"}
          value={current.code}
          theme={theme === "dark" ? "vs-dark" : "light"}
          options={{
            readOnly: true,
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            aria-label="Previous step"
            title="Previous step"
            onClick={() => step(-1)}
            disabled={index === 0}
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <Button size="sm" className="gap-2" onClick={togglePlay}>
            {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
            {playing ? "Pause" : index >= last ? "Replay" : "Play"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Next step"
            title="Next step"
            onClick={() => step(1)}
            disabled={index >= last}
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>
        <Button
          size="sm"
          variant="ghost"
          aria-label="Back to start"
          onClick={() => {
            setIsPlaying(false);
            setIndex(0);
          }}
        >
          <RotateCcwIcon className="size-4" />
        </Button>

        <input
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(e) => {
            setIsPlaying(false);
            setIndex(Number(e.target.value));
          }}
          className="flex-1 min-w-32 accent-primary"
          aria-label="Replay position"
        />

        <div className="flex gap-1">
          {SPEEDS.map((s) => (
            <Button
              key={s}
              size="sm"
              variant={speed === s ? "default" : "ghost"}
              className="px-2"
              onClick={() => setSpeed(s)}
            >
              {s}x
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default CodeReplay;

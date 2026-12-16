import { CircleCheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getDifficultyClass } from "@/lib/utils";

const display = { fontFamily: "'Space Grotesk', sans-serif" };
const mono = { fontFamily: "'JetBrains Mono', monospace" };

const Section = ({ title, children }) => (
  <div className="rounded-lg border border-border bg-card p-5">
    <h2 style={display} className="text-lg font-bold mb-3 text-foreground">
      {title}
    </h2>
    {children}
  </div>
);

/**
 * The problem's statement, examples and constraints. Used on the practice page
 * (with a problem picker) and in a session (without one).
 */
function ProblemDescription({
  problem,
  header,
  currentProblemId,
  onProblemChange,
  allProblems,
  progress,
}) {
  if (!problem) return null;

  return (
    <div className="h-full overflow-y-auto bg-background">
      {/* HEADER */}
      <div className="p-6 border-b border-border">
        {header || (
          <>
            <div className="flex items-start justify-between gap-3 mb-2">
              <h1 style={display} className="text-3xl font-bold text-foreground">
                {problem.title}
              </h1>
              <Badge variant="outline" className={getDifficultyClass(problem.difficulty)}>
                {problem.difficulty}
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-muted-foreground">{problem.category}</p>
              {progress?.[problem.id]?.solved && (
                <span className="flex items-center gap-1 text-sm font-medium text-chart-1">
                  <CircleCheckIcon className="size-4" />
                  Solved
                </span>
              )}
            </div>
          </>
        )}

        {onProblemChange && (
          <div className="mt-4">
            <Select value={currentProblemId} onValueChange={onProblemChange}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {allProblems.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {progress?.[p.id]?.solved ? "✓ " : ""}
                    {p.title} - {p.difficulty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="p-6 space-y-5">
        <Section title="Description">
          <div className="space-y-3 leading-relaxed text-foreground/90">
            <p>{problem.description.text}</p>
            {problem.description.notes?.map((note, idx) => (
              <p key={idx}>{note}</p>
            ))}
          </div>
        </Section>

        <Section title="Examples">
          <div className="space-y-4">
            {problem.examples.map((example, idx) => (
              <div key={idx}>
                <p className="font-semibold text-foreground mb-2">
                  Example {idx + 1}
                </p>
                <div
                  style={mono}
                  className="rounded-lg bg-muted/50 p-4 text-sm space-y-1.5"
                >
                  <div className="flex gap-2">
                    <span className="text-primary font-bold min-w-[70px]">Input:</span>
                    <span>{example.input}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-chart-1 font-bold min-w-[70px]">Output:</span>
                    <span>{example.output}</span>
                  </div>
                  {example.explanation && (
                    <p className="pt-2 mt-2 border-t border-border font-sans text-xs text-muted-foreground">
                      <span className="font-semibold">Explanation:</span>{" "}
                      {example.explanation}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Constraints">
          <ul className="space-y-2 text-foreground/90">
            {problem.constraints.map((constraint, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-primary">•</span>
                <code style={mono} className="text-sm">
                  {constraint}
                </code>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  );
}

export default ProblemDescription;

import { useState } from "react";
import { CheckIcon, Loader2Icon, SaveIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useGenerateScorecard, useSaveScorecard } from "@/hooks/useSessions";

const RECOMMENDATIONS = [
  ["strong_hire", "Strong hire"],
  ["hire", "Hire"],
  ["lean_hire", "Lean hire"],
  ["lean_no_hire", "Lean no hire"],
  ["no_hire", "No hire"],
];

const SCORES = [
  ["correctness", "Correctness"],
  ["complexity", "Complexity / efficiency"],
  ["codeQuality", "Code quality"],
  ["communication", "Communication"],
];

const LISTS = [
  ["strengths", "Strengths"],
  ["concerns", "Concerns"],
  ["followUpQuestions", "Follow-up questions"],
];

// ? text boxes grow with their text (field-sizing), so there are no small boxes
// ? with their own scrollbars; rows is the starting height where that's unsupported
const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm leading-relaxed text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20";
const growing = `${field} resize-none field-sizing-content`;
const fieldLabel = "text-sm font-medium text-foreground";

// ? 1-2 red, 3 amber, 4-5 green, for the selected score button
const scoreTone = (n) =>
  n <= 2
    ? "bg-destructive text-white border-destructive"
    : n === 3
      ? "bg-amber-500 text-black border-amber-500"
      : "bg-chart-1 text-black border-chart-1";

// ? lists are edited as one item per line
const toForm = (scorecard) => ({
  ...scorecard,
  ...Object.fromEntries(LISTS.map(([key]) => [key, (scorecard[key] || []).join("\n")])),
});
const fromForm = (form) => ({
  ...form,
  ...Object.fromEntries(
    LISTS.map(([key]) => [key, form[key].split("\n").map((line) => line.trim()).filter(Boolean)]),
  ),
});

// ! AI drafts, the interviewer decides: the draft is fully editable and is only
// ! marked "reviewed" once the interviewer saves it
function ScorecardPanel({ sessionId, scorecard, enabled }) {
  const generate = useGenerateScorecard();
  const save = useSaveScorecard();
  const [form, setForm] = useState(() => (scorecard ? toForm(scorecard) : null));
  // ? the form as last saved: the Save button turns into "Saved" until something changes
  const [savedJson, setSavedJson] = useState(() =>
    scorecard?.status === "final" ? JSON.stringify(toForm(scorecard)) : null,
  );
  const isSaved = !!form && savedJson === JSON.stringify(form);

  const setScore = (key, part, value) =>
    setForm((f) => ({ ...f, scores: { ...f.scores, [key]: { ...f.scores[key], [part]: value } } }));

  const draftButton = (
    <Button
      size="sm"
      variant={form ? "ghost" : "default"}
      className="gap-2"
      disabled={!enabled || generate.isPending}
      onClick={() =>
        (!form || confirm("Replace this scorecard with a new AI draft?")) &&
        generate.mutate(sessionId, { onSuccess: (data) => setForm(toForm(data.scorecard)) })
      }
    >
      {generate.isPending ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <SparklesIcon className="size-4" />
      )}
      {generate.isPending ? "Drafting..." : form ? "Redraft with AI" : "Draft with AI"}
    </Button>
  );

  if (!form) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          AI reads the final code, the test results, the chat and your notes, and drafts a
          scorecard. You review and edit it before saving.
        </p>
        {!enabled && (
          <p className="text-sm text-amber-500">
            The AI scorecard isn't set up on this server yet (it needs an AI API key).
          </p>
        )}
        {draftButton}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline" className={isSaved ? "text-chart-1" : "text-amber-500"}>
          {isSaved
            ? "Reviewed by interviewer"
            : scorecard?.status === "final"
              ? "Unsaved changes"
              : "AI draft: not reviewed yet"}
        </Badge>
        {draftButton}
      </div>

      <div className="space-y-1.5">
        <span className={fieldLabel}>Recommendation</span>
        <Select
          value={form.recommendation}
          onValueChange={(value) => setForm({ ...form, recommendation: value })}
        >
          <SelectTrigger className="w-full sm:w-56" aria-label="Recommendation">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {RECOMMENDATIONS.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="block space-y-1.5">
        <span className={fieldLabel}>Summary</span>
        <textarea
          className={growing}
          rows={4}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
        />
      </label>

      {/* ? one score per row: the reasons are sentences, too long for half a column */}
      <div className="space-y-3">
        {SCORES.map(([key, label]) => {
          const current = form.scores[key].score;
          return (
            <div key={key} className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={fieldLabel}>{label}</span>
                <div className="flex gap-1" role="radiogroup" aria-label={`${label} score`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={current === n}
                      onClick={() => setScore(key, "score", n)}
                      className={cn(
                        "size-8 rounded-md border text-sm font-semibold transition-colors",
                        current === n
                          ? scoreTone(n)
                          : "border-border text-muted-foreground hover:border-primary hover:text-foreground",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                className={growing}
                rows={2}
                value={form.scores[key].reason}
                onChange={(e) => setScore(key, "reason", e.target.value)}
                aria-label={`${label} reason`}
              />
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["timeComplexity", "Time complexity"],
          ["spaceComplexity", "Space complexity"],
        ].map(([key, label]) => (
          <label key={key} className="block space-y-1.5">
            <span className={fieldLabel}>{label}</span>
            <input
              className={cn(field, "font-mono")}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>

      {LISTS.map(([key, label]) => (
        <label key={key} className="block space-y-1.5">
          <span className={fieldLabel}>
            {label} <span className="text-xs font-normal text-muted-foreground">(one per line)</span>
          </span>
          <textarea
            className={growing}
            rows={3}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </label>
      ))}

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          AI can be wrong: check it against the replay and the tests.
        </span>
        <Button
          size="sm"
          variant={isSaved ? "outline" : "default"}
          className="gap-2"
          disabled={save.isPending || isSaved}
          onClick={() => {
            const saving = JSON.stringify(form);
            save.mutate(
              { id: sessionId, scorecard: fromForm(form) },
              { onSuccess: () => setSavedJson(saving) },
            );
          }}
        >
          {save.isPending ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : isSaved ? (
            <CheckIcon className="size-4" />
          ) : (
            <SaveIcon className="size-4" />
          )}
          {save.isPending ? "Saving..." : isSaved ? "Saved" : "Save scorecard"}
        </Button>
      </div>
    </div>
  );
}

export default ScorecardPanel;

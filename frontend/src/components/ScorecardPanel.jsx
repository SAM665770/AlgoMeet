import { useState } from "react";
import { Loader2Icon, SaveIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

const field =
  "w-full rounded-md border border-border bg-background p-2 text-sm text-foreground outline-none focus:border-primary";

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

  const setScore = (key, part, value) =>
    setForm((f) => ({ ...f, scores: { ...f.scores, [key]: { ...f.scores[key], [part]: value } } }));

  const draftButton = (
    <Button
      size="sm"
      variant={form ? "ghost" : "default"}
      className="gap-2 text-foreground"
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
            The AI scorecard isn't set up on this server yet (it needs a Gemini API key).
          </p>
        )}
        {draftButton}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline" className={scorecard?.status === "final" ? "text-chart-1" : "text-amber-500"}>
          {scorecard?.status === "final" ? "Reviewed by interviewer" : "AI draft: not reviewed yet"}
        </Badge>
        {draftButton}
      </div>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-foreground">Recommendation</span>
        <select
          className={field}
          value={form.recommendation}
          onChange={(e) => setForm({ ...form, recommendation: e.target.value })}
        >
          {RECOMMENDATIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium text-foreground">Summary</span>
        <textarea
          className={field}
          rows={4}
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        {SCORES.map(([key, label]) => (
          <div key={key} className="space-y-1 rounded-md border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{label}</span>
              <select
                className="rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground"
                value={form.scores[key].score}
                onChange={(e) => setScore(key, "score", Number(e.target.value))}
                aria-label={`${label} score`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </div>
            <textarea
              className={field}
              rows={2}
              value={form.scores[key].reason}
              onChange={(e) => setScore(key, "reason", e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ["timeComplexity", "Time complexity"],
          ["spaceComplexity", "Space complexity"],
        ].map(([key, label]) => (
          <label key={key} className="block space-y-1">
            <span className="text-sm font-medium text-foreground">{label}</span>
            <input
              className={field}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>

      {LISTS.map(([key, label]) => (
        <label key={key} className="block space-y-1">
          <span className="text-sm font-medium text-foreground">
            {label} <span className="text-xs text-muted-foreground">(one per line)</span>
          </span>
          <textarea
            className={field}
            rows={3}
            value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </label>
      ))}

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {scorecard?.model && `Drafted by ${scorecard.model}. `}AI can be wrong: check it against the replay and the tests.
        </span>
        <Button
          size="sm"
          className="gap-2 text-foreground"
          disabled={save.isPending}
          onClick={() => save.mutate({ id: sessionId, scorecard: fromForm(form) })}
        >
          {save.isPending ? <Loader2Icon className="size-4 animate-spin" /> : <SaveIcon className="size-4" />}
          Save scorecard
        </Button>
      </div>
    </div>
  );
}

export default ScorecardPanel;

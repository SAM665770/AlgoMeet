import { CheckCircle2Icon, EyeOffIcon, Loader2Icon, XCircleIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const mono = { fontFamily: "'JetBrains Mono', monospace" };
const show = (value) => JSON.stringify(value);

// ! results of a Submit: sample tests show input / expected / actual; hidden
// ! tests only say passed or failed, so their answers never reach the candidate.
// ! The report passes `hiddenDetails`: the server sends it to the host, and to the
// ! candidate only after the session has ended.
function TestResults({ submission, isSubmitting, emptyText }) {
  const hiddenByIndex = new Map(
    (submission?.hiddenDetails || []).map((detail) => [detail.index, detail]),
  );

  if (isSubmitting) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2Icon className="size-4 animate-spin" />
        Running all test cases...
      </div>
    );
  }

  if (!submission) {
    return (
      <p className="text-sm text-muted-foreground">
        {emptyText || 'Click "Submit" to run your code against all test cases, hidden ones included.'}
      </p>
    );
  }

  const allPassed = submission.total > 0 && submission.passed === submission.total;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span
          className={cn(
            "font-semibold",
            allPassed ? "text-chart-1" : "text-destructive",
          )}
        >
          {allPassed ? "Accepted" : "Not accepted"}: {submission.passed}/{submission.total} tests passed
        </span>
        {submission.time != null && (
          <span className="text-xs text-muted-foreground">
            {submission.time}s CPU
            {submission.memory ? ` · ${(submission.memory / 1024).toFixed(1)} MB` : ""}
          </span>
        )}
        {submission.language && (
          <span className="text-xs text-muted-foreground capitalize">{submission.language}</span>
        )}
      </div>

      {submission.error && (
        <pre style={mono} className="text-xs text-destructive whitespace-pre-wrap rounded-md bg-destructive/10 p-3">
          {submission.error}
        </pre>
      )}

      <div className="space-y-2">
        {submission.results?.map((result) => (
          <div
            key={result.index}
            className="rounded-md border border-border bg-background/50 px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              {result.passed ? (
                <CheckCircle2Icon className="size-4 text-chart-1 shrink-0" />
              ) : (
                <XCircleIcon className="size-4 text-destructive shrink-0" />
              )}
              <span className="font-medium text-foreground">
                {result.sample ? "Example" : "Hidden test"} {result.index + 1}
              </span>
              {!result.sample && <EyeOffIcon className="size-3.5 text-muted-foreground" />}
              {!result.sample && hiddenByIndex.has(result.index) && (
                <span className="text-xs text-muted-foreground">hidden during the interview</span>
              )}
            </div>

            {result.sample && result.input && (
              <div style={mono} className="mt-1.5 space-y-0.5 text-xs text-muted-foreground">
                <div>Input: {result.input.map(show).join(", ")}</div>
                <div>Expected: {show(result.expected)}</div>
                {"actual" in result && <div>Got: {show(result.actual)}</div>}
              </div>
            )}
            {!result.sample && hiddenByIndex.has(result.index) && (
              <div style={mono} className="mt-1.5 space-y-0.5 text-xs text-muted-foreground">
                <div className="break-all">
                  Input: {hiddenByIndex.get(result.index).input.map(show).join(", ")}
                </div>
                <div className="break-all">Expected: {show(hiddenByIndex.get(result.index).expected)}</div>
                {"actual" in hiddenByIndex.get(result.index) && (
                  <div className="break-all">Got: {show(hiddenByIndex.get(result.index).actual)}</div>
                )}
              </div>
            )}
            {result.error && (
              <div style={mono} className="mt-1.5 text-xs text-destructive">
                {result.error}
              </div>
            )}
          </div>
        ))}
      </div>

      {submission.ownOutput && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1">Your own output</p>
          <pre style={mono} className="text-xs text-foreground whitespace-pre-wrap">
            {submission.ownOutput}
          </pre>
        </div>
      )}
    </div>
  );
}

export default TestResults;

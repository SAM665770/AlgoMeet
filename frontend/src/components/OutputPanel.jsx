import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import TestResults from "@/components/TestResults";

const mono = { fontFamily: "'JetBrains Mono', monospace" };

// ? the bottom panel: Output (Run), Tests (Submit) and, for the host, Notes.
// ? `tab` / `onTabChange` are controlled by the page, so Submit can switch to Tests.
function OutputPanel({
  output,
  submission,
  isSubmitting,
  showTests = false,
  notes,
  tab = "output",
  onTabChange,
  collapsed = false,
  onToggleCollapsed,
}) {
  const tabs = [
    { key: "output", label: "Output" },
    showTests && { key: "tests", label: "Tests" },
    notes && { key: "notes", label: "Notes" },
  ].filter(Boolean);

  return (
    <div className="h-full flex flex-col bg-card">
      {/* ? h-10 (40px) matches the collapsedSize the pages give this panel */}
      <div className="h-10 shrink-0 flex items-center gap-1 px-2 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => {
              onTabChange?.(t.key);
              // ? picking a tab of a folded panel opens it, like LeetCode
              if (collapsed) onToggleCollapsed?.();
            }}
            className={cn(
              "h-full flex items-center px-3 text-sm font-semibold border-b-2 -mb-px transition-colors",
              tab === t.key || tabs.length === 1
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
        {onToggleCollapsed && (
          <button
            onClick={onToggleCollapsed}
            className="ml-auto p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label={collapsed ? "Expand panel" : "Collapse panel"}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <ChevronUpIcon className="size-4" /> : <ChevronDownIcon className="size-4" />}
          </button>
        )}
      </div>

      {/* ? notes stay mounted (just hidden) so switching tabs never loses typing */}
      {notes && (
        <div className={cn("flex-1 min-h-0 p-4", tab !== "notes" && "hidden")}>{notes}</div>
      )}

      <div className={cn("flex-1 min-h-0 overflow-auto p-4", tab === "notes" && notes && "hidden")}>
        {tab === "tests" && showTests ? (
          <TestResults submission={submission} isSubmitting={isSubmitting} />
        ) : output === null || output === undefined ? (
          <p className="text-sm text-muted-foreground">
            Click "Run Code" to see the output here...
          </p>
        ) : output.success ? (
          <pre style={mono} className="text-sm text-chart-1 whitespace-pre-wrap">
            {output.output}
          </pre>
        ) : (
          <div>
            {output.output && (
              <pre
                style={mono}
                className="text-sm text-foreground whitespace-pre-wrap mb-2"
              >
                {output.output}
              </pre>
            )}
            <pre style={mono} className="text-sm text-destructive whitespace-pre-wrap">
              {output.error}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default OutputPanel;

const mono = { fontFamily: "'JetBrains Mono', monospace" };

function OutputPanel({ output }) {
  return (
    <div className="h-full flex flex-col bg-card">
      <div className="px-4 py-2 border-b border-border text-sm font-semibold text-foreground">
        Output
      </div>
      <div className="flex-1 overflow-auto p-4">
        {output === null ? (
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

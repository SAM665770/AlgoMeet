import Editor from "@monaco-editor/react";
import { Loader2Icon, PlayIcon, SendIcon } from "lucide-react";
import { LANGUAGE_CONFIG } from "@/data/problems";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/hooks/useTheme";

function CodeEditorPanel({
  selectedLanguage,
  code,
  isRunning,
  onLanguageChange,
  onCodeChange,
  onRunCode,
  onSubmit,
  isSubmitting,
  toolbarExtra,
}) {
  const { theme } = useTheme();

  return (
    <div className="h-full flex flex-col bg-card">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-border">
        <div className="flex items-center gap-3">
          <img
            src={LANGUAGE_CONFIG[selectedLanguage].icon}
            alt={LANGUAGE_CONFIG[selectedLanguage].name}
            className="size-5"
          />
          <Select value={selectedLanguage} onValueChange={onLanguageChange}>
            <SelectTrigger size="sm" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
                <SelectItem key={key} value={key}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {toolbarExtra}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={onSubmit ? "outline" : "default"}
            className="gap-2 text-foreground"
            disabled={isRunning || isSubmitting}
            onClick={onRunCode}
          >
            {isRunning ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <PlayIcon className="size-4" />
                Run Code
              </>
            )}
          </Button>

          {/* ? Submit runs all test cases on the server, hidden ones included */}
          {onSubmit && (
            <Button
              size="sm"
              className="gap-2 text-foreground"
              disabled={isRunning || isSubmitting}
              onClick={onSubmit}
            >
              {isSubmitting ? (
                <Loader2Icon className="size-4 animate-spin" />
              ) : (
                <SendIcon className="size-4" />
              )}
              Submit
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={LANGUAGE_CONFIG[selectedLanguage].monacoLang}
          value={code}
          onChange={(value) => onCodeChange(value ?? "")}
          theme={theme === "dark" ? "vs-dark" : "light"}
          // ! Monaco measures character widths once. If JetBrains Mono is still
          // ! downloading, it measures the fallback font and the cursor drifts from
          // ! where the text really goes; measure again when the font is ready
          onMount={(_, monaco) => {
            document.fonts
              .load("15px 'JetBrains Mono'")
              .then(() => monaco.editor.remeasureFonts());
          }}
          options={{
            fontSize: 15,
            fontFamily: "'JetBrains Mono', monospace",
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            minimap: { enabled: false },
          }}
        />
      </div>
    </div>
  );
}

export default CodeEditorPanel;

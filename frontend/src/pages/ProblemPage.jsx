import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { Group, Panel, Separator } from "react-resizable-panels";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";
import { PROBLEMS } from "@/data/problems";
import Navbar from "@/components/Navbar";
import ProblemDescription from "@/components/ProblemDescription";
import CodeEditorPanel from "@/components/CodeEditorPanel";
import OutputPanel from "@/components/OutputPanel";
import { executeCode, submitCode, testsPassed } from "@/lib/codeRunner";
import { useQueryClient } from "@tanstack/react-query";
import { useProblemProgress } from "@/hooks/useSessions";
import { useCollapsiblePanel } from "@/hooks/useCollapsiblePanel";

const triggerConfetti = () => {
  confetti({ particleCount: 80, spread: 250, origin: { x: 0.2, y: 0.6 } });
  confetti({ particleCount: 80, spread: 250, origin: { x: 0.8, y: 0.6 } });
};

// ! solo practice: one problem, the editor and the output, no video
function ProblemPage() {
  const { id } = useParams();
  const problem = PROBLEMS[id];

  // ? unknown id in the URL: back to the list
  if (!problem) return <Navigate to="/problems" replace />;

  // ? key={id}: switching problems remounts the workspace, which resets the
  // ? code, language and output without any syncing effects
  return <ProblemWorkspace key={id} problem={problem} />;
}

function ProblemWorkspace({ problem }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: progress } = useProblemProgress();
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(problem.starterCode.javascript);
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bottomTab, setBottomTab] = useState("output");
  const outputPanel = useCollapsiblePanel(40);

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setCode(problem.starterCode[newLanguage]);
    setOutput(null);
    setSubmission(null);
  };

  // ! Submit: every test case runs on the server, hidden ones included
  const handleSubmit = async () => {
    setIsSubmitting(true);
    setBottomTab("tests");
    outputPanel.expand();
    const result = await submitCode({ language, code, problemId: problem.id });
    setSubmission(result);
    setIsSubmitting(false);
    // ? the server saved this attempt; refresh the solved marks
    queryClient.invalidateQueries({ queryKey: ["problemProgress"] });

    if (result.total > 0 && result.passed === result.total) {
      triggerConfetti();
      toast.success("Accepted: all test cases passed!");
    } else {
      toast.error(`${result.passed}/${result.total || "?"} test cases passed`);
    }
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);
    setBottomTab("output");
    outputPanel.expand();

    const result = await executeCode(language, code);
    setOutput(result);
    setIsRunning(false);

    if (!result.success) {
      toast.error("Code execution failed!");
      return;
    }

    // ? answers allowed in any order can't be compared as printed text
    if (!problem.expectedOutput) {
      toast("Code ran. Answers can be in any order here, so use Submit to check them.");
      return;
    }

    // ! the starter code prints the test cases; compare with the expected output
    if (testsPassed(result.output, problem.expectedOutput[language])) {
      triggerConfetti();
      toast.success("All tests passed! Great job!");
    } else {
      toast.error("Tests failed. Check your output!");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar />

      <div className="flex-1 min-h-0">
        <Group orientation="horizontal">
          <Panel defaultSize="40%" minSize="25%">
            <ProblemDescription
              problem={problem}
              currentProblemId={problem.id}
              onProblemChange={(newId) => navigate(`/problem/${newId}`)}
              allProblems={Object.values(PROBLEMS)}
              progress={progress}
            />
          </Panel>

          <Separator className="w-1.5 bg-border hover:bg-primary transition-colors" />

          <Panel defaultSize="60%" minSize="30%">
            <Group orientation="vertical">
              <Panel defaultSize="70%" minSize="30%">
                <CodeEditorPanel
                  selectedLanguage={language}
                  code={code}
                  isRunning={isRunning}
                  onLanguageChange={handleLanguageChange}
                  onCodeChange={setCode}
                  onRunCode={handleRunCode}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                />
              </Panel>

              <Separator className="h-1.5 bg-border hover:bg-primary transition-colors" />

              <Panel defaultSize="30%" minSize="15%" {...outputPanel.panelProps}>
                <OutputPanel
                  output={output}
                  submission={submission}
                  isSubmitting={isSubmitting}
                  showTests
                  tab={bottomTab}
                  onTabChange={setBottomTab}
                  collapsed={outputPanel.collapsed}
                  onToggleCollapsed={outputPanel.toggle}
                />
              </Panel>
            </Group>
          </Panel>
        </Group>
      </div>
    </div>
  );
}

export default ProblemPage;

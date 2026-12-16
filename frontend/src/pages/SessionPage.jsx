import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import { Loader2Icon, LogOutIcon, PhoneOffIcon, RadioIcon } from "lucide-react";
import toast from "react-hot-toast";
import {
  useEndSession,
  useJoinSession,
  useSessionById,
} from "@/hooks/useSessions";
import useStreamClient from "@/hooks/useStreamClient";
import useCodeSync from "@/hooks/useCodeSync";
import { PROBLEMS } from "@/data/problems";
import { executeCode } from "@/lib/codeRunner";
import { capitalize, getDifficultyClass } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import ProblemDescription from "@/components/ProblemDescription";
import CodeEditorPanel from "@/components/CodeEditorPanel";
import OutputPanel from "@/components/OutputPanel";
import VideoCallUI from "@/components/VideoCallUI";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useUser();

  const { data, isLoading: loadingSession, isError, refetch } = useSessionById(id);
  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();

  const session = data?.session;
  const isHost = session?.host?.clerkId === user?.id;
  const isParticipant = session?.participant?.clerkId === user?.id;

  const problem = session
    ? Object.values(PROBLEMS).find((p) => p.title === session.problemTitle)
    : null;

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const { streamClient, call, chatClient, channel, isInitializingCall } =
    useStreamClient(session, loadingSession, isHost, isParticipant);

  // ! shared editor: both people see the same code and the same output
  const { shareCode, shareOutput } = useCodeSync({
    call,
    myUserId: user?.id,
    isHost,
    code,
    language,
    onRemoteCode: (remoteCode, remoteLanguage) => {
      if (remoteLanguage) setLanguage(remoteLanguage);
      setCode(remoteCode);
    },
    onRemoteOutput: (remoteOutput, name) => {
      setOutput(remoteOutput);
      toast(`${name || "Your partner"} ran the code`, { icon: "▶️" });
    },
  });

  // ? load the starter code once the problem is known
  const starterLoaded = useRef(false);
  useEffect(() => {
    if (problem && !starterLoaded.current) {
      setCode(problem.starterCode[language]);
      starterLoaded.current = true;
    }
  }, [problem, language]);

  // ! auto-join: a visitor who is neither host nor participant joins as participant
  const joinRequested = useRef(false);
  useEffect(() => {
    if (!session || !user || loadingSession) return;
    if (isHost || isParticipant || session.status !== "active") return;
    if (joinRequested.current) return; // ? only once, even while the session is polled

    joinRequested.current = true;
    joinSessionMutation.mutate(id, {
      onSuccess: () => refetch(),
      onError: () => navigate("/dashboard"), // ? full or ended
    });
  }, [session, user, loadingSession, isHost, isParticipant, id, joinSessionMutation, refetch, navigate]);

  // ! the host ended it: everyone goes back to the dashboard (the page polls every 5 s)
  useEffect(() => {
    if (session?.status === "completed") {
      if (!isHost) toast("The host ended this session");
      navigate("/dashboard");
    }
  }, [session?.status, isHost, navigate]);

  // ? a bad or deleted session id
  useEffect(() => {
    if (isError) {
      toast.error("Session not found");
      navigate("/dashboard");
    }
  }, [isError, navigate]);

  // ? local edits are applied here and shared; remote ones only set state
  const handleCodeChange = (newCode) => {
    setCode(newCode);
    shareCode(newCode, language);
  };

  const handleLanguageChange = (newLanguage) => {
    const starter = problem?.starterCode?.[newLanguage] || "";
    setLanguage(newLanguage);
    setCode(starter);
    setOutput(null);
    shareCode(starter, newLanguage);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);
    const result = await executeCode(language, code);
    setOutput(result);
    setIsRunning(false);
    shareOutput(result);
  };

  const handleEndSession = () => {
    if (!confirm("End this session for both of you?")) return;
    endSessionMutation.mutate(id, { onSuccess: () => navigate("/dashboard") });
  };

  // ! the red "leave call" button: the host is asked whether to end the session
  // ! for both; Cancel just leaves (they can rejoin). The candidate always just leaves.
  const handleLeaveCall = () => {
    if (
      isHost &&
      session?.status === "active" &&
      confirm("End this session for both of you? Cancel to just leave the call.")
    ) {
      endSessionMutation.mutate(id, { onSettled: () => navigate("/dashboard") });
      return;
    }
    navigate("/dashboard");
  };

  const header = (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h1 style={display} className="text-3xl font-bold text-foreground">
          {session?.problemTitle || "Loading..."}
        </h1>
        {problem?.category && (
          <p className="text-muted-foreground mt-1">{problem.category}</p>
        )}
        <p className="text-sm text-muted-foreground mt-2">
          Host: {session?.host?.name || "..."} • {session?.participant ? 2 : 1}/2
          participants
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {session?.difficulty && (
          <Badge variant="outline" className={getDifficultyClass(session.difficulty)}>
            {capitalize(session.difficulty)}
          </Badge>
        )}
        {isHost && session?.status === "active" && (
          <Button
            size="sm"
            variant="destructive"
            className="gap-2"
            onClick={handleEndSession}
            disabled={endSessionMutation.isPending}
          >
            {endSessionMutation.isPending ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              <LogOutIcon className="size-4" />
            )}
            End Session
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar />

      <div className="flex-1 min-h-0">
        <Group orientation="horizontal">
          {/* LEFT: problem + shared editor + output */}
          <Panel defaultSize="50%" minSize="30%">
            <Group orientation="vertical">
              <Panel defaultSize="45%" minSize="15%">
                {problem ? (
                  <ProblemDescription problem={problem} header={header} />
                ) : (
                  <div className="p-6">{header}</div>
                )}
              </Panel>

              <Separator className="h-1.5 bg-border hover:bg-primary transition-colors" />

              <Panel defaultSize="55%" minSize="25%">
                <Group orientation="vertical">
                  <Panel defaultSize="70%" minSize="30%">
                    <CodeEditorPanel
                      selectedLanguage={language}
                      code={code}
                      isRunning={isRunning}
                      onLanguageChange={handleLanguageChange}
                      onCodeChange={handleCodeChange}
                      onRunCode={handleRunCode}
                      toolbarExtra={
                        call && (
                          <span className="hidden md:flex items-center gap-1.5 text-xs text-chart-1">
                            <RadioIcon className="size-3.5" />
                            Live: shared with your partner
                          </span>
                        )
                      }
                    />
                  </Panel>

                  <Separator className="h-1.5 bg-border hover:bg-primary transition-colors" />

                  <Panel defaultSize="30%" minSize="15%">
                    <OutputPanel output={output} />
                  </Panel>
                </Group>
              </Panel>
            </Group>
          </Panel>

          <Separator className="w-1.5 bg-border hover:bg-primary transition-colors" />

          {/* RIGHT: video call + chat */}
          <Panel defaultSize="50%" minSize="30%">
            <div className="h-full p-4 overflow-auto bg-background">
              {isInitializingCall ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <Loader2Icon className="size-10 mx-auto animate-spin text-primary mb-3" />
                    <p className="text-muted-foreground">Connecting to video call...</p>
                  </div>
                </div>
              ) : !streamClient || !call ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center max-w-sm">
                    <div className="size-20 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                      <PhoneOffIcon className="size-10 text-destructive" />
                    </div>
                    <h2 style={display} className="text-2xl font-bold text-foreground">
                      Connection Failed
                    </h2>
                    <p className="text-muted-foreground mt-1">
                      Unable to connect to the video call.
                    </p>
                  </div>
                </div>
              ) : (
                <StreamVideo client={streamClient}>
                  <StreamCall call={call}>
                    <VideoCallUI
                      chatClient={chatClient}
                      channel={channel}
                      onLeave={handleLeaveCall}
                    />
                  </StreamCall>
                </StreamVideo>
              )}
            </div>
          </Panel>
        </Group>
      </div>
    </div>
  );
}

export default SessionPage;

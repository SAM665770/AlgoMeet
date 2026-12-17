import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { Group, Panel, Separator } from "react-resizable-panels";
import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import {
  LinkIcon,
  Loader2Icon,
  LogOutIcon,
  PhoneOffIcon,
  RadioIcon,
  ScanEyeIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  useEndSession,
  useJoinSession,
  useSessionById,
} from "@/hooks/useSessions";
import useStreamClient from "@/hooks/useStreamClient";
import useCodeSync from "@/hooks/useCodeSync";
import useReplayRecorder from "@/hooks/useReplayRecorder";
import useFocusMode from "@/hooks/useFocusMode";
import FocusModeGate from "@/components/FocusModeGate";
import { PROBLEMS } from "@/data/problems";
import { executeCode, submitCode } from "@/lib/codeRunner";
import SessionTimer from "@/components/SessionTimer";
import NotesPanel from "@/components/NotesPanel";
import { capitalize, getDifficultyClass } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import ProblemDescription from "@/components/ProblemDescription";
import CodeEditorPanel from "@/components/CodeEditorPanel";
import OutputPanel from "@/components/OutputPanel";
import { useCollapsiblePanel } from "@/hooks/useCollapsiblePanel";
import VideoCallUI from "@/components/VideoCallUI";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

function SessionPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const invite = searchParams.get("invite") || undefined; // ? private sessions' link
  const { user } = useUser();

  const {
    data,
    dataUpdatedAt,
    isLoading: loadingSession,
    isFetching,
    isError,
    refetch,
  } = useSessionById(id, invite);
  const joinSessionMutation = useJoinSession();
  const endSessionMutation = useEndSession();

  const session = data?.session;
  const isHost = session?.host?.clerkId === user?.id;
  const isParticipant = session?.participant?.clerkId === user?.id;
  // ? server time minus this computer's time (for the timer and the replay)
  const clockOffset = data?.serverNow ? data.serverNow - dataUpdatedAt : 0;

  const problem = session
    ? Object.values(PROBLEMS).find((p) => p.title === session.problemTitle)
    : null;

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [submission, setSubmission] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bottomTab, setBottomTab] = useState("output");
  const outputPanel = useCollapsiblePanel(40);

  const { streamClient, call, chatClient, channel, isInitializingCall } =
    useStreamClient(session, loadingSession, isHost, isParticipant);

  // ? who is in the video call right now. session.participant only says the
  // ? candidate seat is taken (they keep it after leaving, so they can rejoin).
  const [inCallCount, setInCallCount] = useState(null);
  useEffect(() => {
    if (!call) return;
    const subscription = call.state.participants$.subscribe((people) =>
      setInCallCount(people.length),
    );
    return () => {
      subscription.unsubscribe();
      setInCallCount(null);
    };
  }, [call]);

  // ! code replay: record this person's own edits while the session is live
  const { record, flush } = useReplayRecorder({
    sessionId: id,
    enabled: session?.status === "active" && (isHost || isParticipant),
    clockOffset,
  });

  // ! focus mode (if the host turned it on): fullscreen + tab-leave alerts
  const focus = useFocusMode({
    enabled: !!session?.focusMode && session?.status === "active",
    isCandidate: isParticipant,
    call,
    sessionId: id,
    myUserId: user?.id,
  });
  const focusAlerts = session?.focusEvents?.length || 0;

  // ! shared editor: both people see the same code and the same output
  const { shareCode, shareOutput, shareTestResults } = useCodeSync({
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
      setBottomTab("output");
      outputPanel.expand();
      toast(`${name || "Your partner"} ran the code`, { icon: "▶️" });
    },
    onRemoteTestResults: (remoteSubmission, name) => {
      setSubmission(remoteSubmission);
      setBottomTab("tests");
      outputPanel.expand();
      toast(
        `${name || "Your partner"} submitted: ${remoteSubmission.passed}/${remoteSubmission.total} tests passed`,
      );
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
    // ? isFetching: wait for fresh data. Coming back to the page first shows the
    // ? cached copy from before you joined, which would make you join again.
    if (!session || !user || loadingSession || isFetching) return;
    if (isHost || isParticipant || session.status !== "active") return;
    if (joinRequested.current) return; // ? only once, even while the session is polled

    joinRequested.current = true;
    joinSessionMutation.mutate(
      { id, invite },
      {
        onSuccess: () => refetch(),
        onError: () => navigate("/dashboard"), // ? full, ended, or a wrong invite
      },
    );
  }, [session, user, loadingSession, isFetching, isHost, isParticipant, id, invite, joinSessionMutation, refetch, navigate]);

  // ! the session ended (the page polls every 5 s): the host goes to the
  // ! interview report, the candidate back to the dashboard
  useEffect(() => {
    if (session?.status === "completed") {
      if (isHost) {
        navigate(`/session/${id}/report`, { replace: true });
      } else {
        toast("The host ended this session");
        navigate("/dashboard");
      }
    }
  }, [session?.status, isHost, id, navigate]);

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
    record(newCode, language);
  };

  const handleLanguageChange = (newLanguage) => {
    const starter = problem?.starterCode?.[newLanguage] || "";
    setLanguage(newLanguage);
    setCode(starter);
    setOutput(null);
    shareCode(starter, newLanguage);
    record(starter, newLanguage);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setOutput(null);
    setBottomTab("output");
    outputPanel.expand();
    const result = await executeCode(language, code);
    setOutput(result);
    setIsRunning(false);
    shareOutput(result);
  };

  // ! Submit: all test cases run on the server; the result is saved to the session
  const handleSubmit = async () => {
    if (!problem) return;
    setIsSubmitting(true);
    setBottomTab("tests");
    outputPanel.expand();
    record(code, language); // ? the submitted code is part of the replay
    const result = await submitCode({ language, code, problemId: problem.id, sessionId: id });
    setSubmission(result);
    setIsSubmitting(false);
    shareTestResults(result);
  };

  // ? send any unsent replay snapshots before the session closes
  const endSession = async () => {
    await flush();
    endSessionMutation.mutate(id, {
      onSettled: () => navigate(`/session/${id}/report`, { replace: true }),
    });
  };

  const handleEndSession = () => {
    if (!confirm("End this session for both of you?")) return;
    endSession();
  };

  // ! the red "leave call" button: the host is asked whether to end the session
  // ! for both; Cancel just leaves (they can rejoin). The candidate always just leaves.
  const handleLeaveCall = () => {
    if (
      isHost &&
      session?.status === "active" &&
      confirm("End this session for both of you? Cancel to just leave the call.")
    ) {
      endSession();
      return;
    }
    navigate("/dashboard");
  };

  // ! private session: the host shares this link; it's the only way in
  const copyInviteLink = async () => {
    const link = `${window.location.origin}/session/${id}?invite=${session.inviteCode}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied. Send it to your candidate.");
    } catch {
      window.prompt("Copy this invite link:", link); // ? clipboard blocked
    }
  };

  const header = (
    // ? title on top, badges and buttons below: side by side, the badges
    // ? squeezed the title into one word per line in a narrow panel
    <div className="space-y-3">
      <div>
        <h1 style={display} className="text-3xl font-bold text-foreground">
          {session?.problemTitle || "Loading..."}
        </h1>
        {problem?.category && (
          <p className="text-muted-foreground mt-1">{problem.category}</p>
        )}
        <p className="text-sm text-muted-foreground mt-2">
          Host: {session?.host?.name || "..."} •{" "}
          {inCallCount === null
            ? `${session?.participant ? 2 : 1}/2 participants`
            : `${inCallCount}/2 in the call`}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {session?.status === "active" && (
          <SessionTimer
            startedAt={session.startedAt}
            durationMinutes={session.durationMinutes || 45}
            clockOffset={clockOffset}
          />
        )}
        {session?.focusMode && session?.status === "active" && (
          <Badge
            variant="outline"
            className={`gap-1 ${isHost && focusAlerts ? "border-destructive/40 text-destructive" : ""}`}
            title="Focus mode: the candidate works in fullscreen; leaving the tab is reported"
          >
            <ScanEyeIcon className="size-3.5" />
            {isHost ? `Focus: ${focusAlerts} alert${focusAlerts === 1 ? "" : "s"}` : "Focus mode"}
          </Badge>
        )}
        {session?.difficulty && (
          <Badge variant="outline" className={getDifficultyClass(session.difficulty)}>
            {capitalize(session.difficulty)}
          </Badge>
        )}
        {isHost && session?.status === "active" && session.inviteCode && !session.participant && (
          <Button size="sm" variant="outline" className="gap-2" onClick={copyInviteLink}>
            <LinkIcon className="size-4" />
            Copy invite link
          </Button>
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
      {focus.needsFullscreen && (
        <FocusModeGate
          hasStarted={focus.hasStarted}
          leftForShare={focus.leftForShare}
          onEnter={focus.enterFullscreen}
        />
      )}
      <Navbar />

      <div className="flex-1 min-h-0">
        {/* ! three columns, like LeetCode with a call beside it: read the problem
            ! and write code side by side; the output folds down to its tabs */}
        <Group orientation="horizontal">
          {/* LEFT: the problem */}
          <Panel defaultSize="30%" minSize="18%">
            {problem ? (
              <ProblemDescription problem={problem} header={header} />
            ) : (
              <div className="p-6">{header}</div>
            )}
          </Panel>

          <Separator className="w-1.5 bg-border hover:bg-primary transition-colors" />

          {/* MIDDLE: shared editor + output */}
          <Panel defaultSize="45%" minSize="30%">
            <Group orientation="vertical">
              <Panel defaultSize="70%" minSize="30%">
                <CodeEditorPanel
                  selectedLanguage={language}
                  code={code}
                  isRunning={isRunning}
                  onLanguageChange={handleLanguageChange}
                  onCodeChange={handleCodeChange}
                  onRunCode={handleRunCode}
                  onSubmit={problem ? handleSubmit : undefined}
                  isSubmitting={isSubmitting}
                  toolbarExtra={
                    call && (
                      <span className="hidden xl:flex items-center gap-1.5 text-xs text-chart-1">
                        <RadioIcon className="size-3.5" />
                        Live: shared with your partner
                      </span>
                    )
                  }
                />
              </Panel>

              <Separator className="h-1.5 bg-border hover:bg-primary transition-colors" />

              <Panel defaultSize="30%" minSize="15%" {...outputPanel.panelProps}>
                <OutputPanel
                  output={output}
                  submission={submission}
                  isSubmitting={isSubmitting}
                  showTests={!!problem}
                  tab={bottomTab}
                  onTabChange={setBottomTab}
                  collapsed={outputPanel.collapsed}
                  onToggleCollapsed={outputPanel.toggle}
                  notes={
                    isHost && session ? (
                      <NotesPanel sessionId={id} initialNotes={session.notes || ""} />
                    ) : null
                  }
                />
              </Panel>
            </Group>
          </Panel>

          <Separator className="w-1.5 bg-border hover:bg-primary transition-colors" />

          {/* RIGHT: video call + chat */}
          <Panel defaultSize="25%" minSize="18%">
            <div className="h-full p-3 overflow-auto bg-background">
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
                      onScreenShareClick={focus.expectSharePicker}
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

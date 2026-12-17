import { Link, Navigate, useParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import {
  ArrowLeftIcon,
  ClipboardCheckIcon,
  FlaskConicalIcon,
  HistoryIcon,
  LoaderIcon,
  NotebookPenIcon,
  ScanEyeIcon,
  VideoIcon,
} from "lucide-react";
import { useReplay, useSessionById } from "@/hooks/useSessions";
import { capitalize, getDifficultyClass } from "@/lib/utils";
import Navbar from "@/components/Navbar";
import CodeReplay from "@/components/CodeReplay";
import TestResults from "@/components/TestResults";
import RecordingsList from "@/components/RecordingsList";
import NotesPanel from "@/components/NotesPanel";
import ScorecardPanel from "@/components/ScorecardPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const display = { fontFamily: "'Space Grotesk', sans-serif" };

// ? fill: the content stretches to the card's full height (the card is as tall as
// ? its grid row), so a tall neighbour doesn't leave an empty gap at the bottom
const Section = ({ icon: Icon, title, children, className, fill }) => (
  <Card className={`bg-card border-border ${fill ? "flex flex-col" : ""} ${className || ""}`}>
    <CardContent className={`p-6 ${fill ? "flex-1 flex flex-col" : ""}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="size-5 text-primary" />
        </div>
        <h2 style={display} className="text-xl font-bold text-foreground">
          {title}
        </h2>
      </div>
      {children}
    </CardContent>
  </Card>
);

const FOCUS_TEXT = {
  tab: "Switched to another tab",
  window: "Left the browser window",
  "fullscreen-exit": "Left fullscreen",
};

// ? focus mode alerts, for the host: when, what, and for how long
const FocusLog = ({ events }) => {
  if (!events.length) {
    return <p className="text-sm text-muted-foreground">No alerts: the candidate stayed in the interview.</p>;
  }
  const awayMs = events.reduce((sum, e) => sum + (e.durationMs || 0), 0);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {events.length} alert{events.length === 1 ? "" : "s"}, away for{" "}
        {Math.max(1, Math.round(awayMs / 1000))} s in total. Alerts aren't proof of anything on their own:
        ask the candidate about them.
      </p>
      {/* ? pr-3: a gap between the times and the scrollbar */}
      <ul className="max-h-60 overflow-auto pr-3 divide-y divide-border text-sm">
        {events.map((e, i) => (
          <li key={i} className="flex justify-between gap-4 py-2">
            <span className="text-foreground">{FOCUS_TEXT[e.type] || e.type}</span>
            <span className="text-muted-foreground shrink-0">
              {new Date(e.at).toLocaleTimeString()}
              {e.durationMs ? ` · ${Math.max(1, Math.round(e.durationMs / 1000))} s` : ""}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const duration = (start, end) =>
  start && end ? `${Math.max(1, Math.round((new Date(end) - new Date(start)) / 60000))} min` : null;

// ! the interview report: what happened in a session, after it ended.
// ! Both people see the replay, tests and recordings; notes and the scorecard
// ! are the host's alone (the backend doesn't send them to anyone else).
function SessionReportPage() {
  const { id } = useParams();
  const { user } = useUser();
  const { data, isLoading, isError } = useSessionById(id);
  const { data: replayData, isLoading: loadingReplay } = useReplay(id);

  if (isError) return <Navigate to="/dashboard" replace />;

  const session = data?.session;
  if (isLoading || !session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center py-24">
          <LoaderIcon className="size-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  // ? still live: the report is for after the session
  if (session.status === "active") return <Navigate to={`/session/${id}`} replace />;

  const isHost = session.host?.clerkId === user?.id;
  const names = {
    [session.host?.clerkId]: session.host?.name,
    ...(session.participant && { [session.participant.clerkId]: session.participant.name }),
  };
  const lastSubmission = session.submissions?.at(-1);
  const actualLength = duration(session.startedAt, session.endedAt);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Button asChild variant="ghost" size="sm" className="gap-2 mb-2 -ml-2 text-muted-foreground">
              <Link to="/dashboard">
                <ArrowLeftIcon className="size-4" />
                Dashboard
              </Link>
            </Button>
            <h1 style={display} className="text-3xl font-bold text-foreground">
              Interview report: {session.problemTitle}
            </h1>
            <p className="text-muted-foreground mt-1">
              {new Date(session.createdAt).toLocaleString()} · Host {session.host?.name}
              {session.participant ? ` · Candidate ${session.participant.name}` : " · No one joined"}
              {actualLength && ` · ${actualLength} of ${session.durationMinutes} planned`}
            </p>
          </div>
          <Badge variant="outline" className={getDifficultyClass(session.difficulty)}>
            {capitalize(session.difficulty)}
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-5">
          <Section icon={HistoryIcon} title="Code replay" className="lg:col-span-3" fill>
            {loadingReplay ? (
              <LoaderIcon className="size-6 animate-spin text-primary" />
            ) : (
              <CodeReplay snapshots={replayData?.snapshots || []} names={names} />
            )}
          </Section>

          <div className="lg:col-span-2 space-y-6">
            <Section icon={FlaskConicalIcon} title="Test results">
              <TestResults
                submission={lastSubmission}
                emptyText="No one pressed Submit in this session."
              />
              {session.submissions?.length > 1 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Latest of {session.submissions.length} submissions:{" "}
                  {session.submissions.map((s) => `${s.passed}/${s.total}`).join(" → ")}
                </p>
              )}
            </Section>

            <Section icon={VideoIcon} title="Recordings">
              <RecordingsList sessionId={id} />
            </Section>
          </div>
        </div>

        {isHost && (
          <div className="grid gap-6 lg:grid-cols-5">
            <Section icon={ClipboardCheckIcon} title="Scorecard" className="lg:col-span-3">
              <ScorecardPanel
                sessionId={id}
                scorecard={session.scorecard}
                enabled={data.scorecardEnabled}
              />
            </Section>

            <div className="lg:col-span-2 space-y-6">
              <Section icon={NotebookPenIcon} title="Your notes">
                {/* ? no fixed height: the box grows with the notes */}
                <NotesPanel sessionId={id} initialNotes={session.notes || ""} />

              </Section>

              {session.focusMode && (
                <Section icon={ScanEyeIcon} title="Focus mode">
                  <FocusLog events={session.focusEvents || []} />
                </Section>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SessionReportPage;

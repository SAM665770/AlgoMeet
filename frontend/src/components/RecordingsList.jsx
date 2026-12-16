import { ExternalLinkIcon, LoaderIcon, VideoIcon } from "lucide-react";
import { useRecordings } from "@/hooks/useSessions";

const minutes = (start, end) =>
  start && end ? `${Math.max(1, Math.round((new Date(end) - new Date(start)) / 60000))} min` : "";

// ? recordings are stored by Stream; the links are signed and expire, so they
// ? are fetched fresh every time this list loads
function RecordingsList({ sessionId }) {
  const { data, isLoading } = useRecordings(sessionId);
  const recordings = data?.recordings || [];

  if (isLoading) return <LoaderIcon className="size-5 animate-spin text-primary" />;

  if (recordings.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No recordings. Press the record button during a call to record it; a recording
        appears here a minute or two after it stops.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {recordings.map((recording) => (
        <li
          key={recording.filename}
          className="flex items-center justify-between gap-3 rounded-md border border-border bg-background/50 px-3 py-2 text-sm"
        >
          <span className="flex items-center gap-2 text-foreground">
            <VideoIcon className="size-4 text-primary" />
            {new Date(recording.startTime).toLocaleTimeString()}{" "}
            <span className="text-muted-foreground">{minutes(recording.startTime, recording.endTime)}</span>
          </span>
          <a
            href={recording.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-primary hover:underline"
          >
            Watch <ExternalLinkIcon className="size-3.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default RecordingsList;

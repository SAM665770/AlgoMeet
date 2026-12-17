import { useEffect, useRef, useState } from "react";
import { LockIcon } from "lucide-react";
import { useUpdateNotes } from "@/hooks/useSessions";

const SAVE_DELAY_MS = 1000;

// ! the interviewer's private notes: saved as they type, never shown to the candidate
// ! (the backend leaves them out of the session for anyone but the host)
function NotesPanel({ sessionId, initialNotes = "" }) {
  const [notes, setNotes] = useState(initialNotes);
  const [status, setStatus] = useState("saved");
  const updateNotes = useUpdateNotes();
  const timer = useRef(null);
  const latest = useRef(notes);

  // ? the newest mutate function, for the save-on-close below
  const mutateRef = useRef(updateNotes.mutate);
  useEffect(() => {
    mutateRef.current = updateNotes.mutate;
  });

  const save = () => {
    clearTimeout(timer.current);
    updateNotes.mutate(
      { id: sessionId, notes: latest.current },
      { onSuccess: () => setStatus("saved"), onError: () => setStatus("error") },
    );
  };

  // ? save what's pending when the panel closes
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        mutateRef.current({ id: sessionId, notes: latest.current });
      }
    },
    [sessionId],
  );

  const handleChange = (event) => {
    setNotes(event.target.value);
    latest.current = event.target.value;
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      save();
    }, SAVE_DELAY_MS);
  };

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <LockIcon className="size-3.5" />
          Private: only you can see these notes
        </span>
        <span>
          {status === "saving" ? "Saving..." : status === "error" ? "Not saved" : "Saved"}
        </span>
      </div>
      <textarea
        value={notes}
        onChange={handleChange}
        maxLength={20000}
        placeholder="How is the candidate approaching the problem? Communication, hints given, edge cases they missed..."
        className="flex-1 min-h-24 w-full resize-none field-sizing-content rounded-md border border-border bg-background p-3 text-sm text-foreground outline-none focus:border-primary"
      />
    </div>
  );
}

export default NotesPanel;

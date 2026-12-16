import { useCallback, useEffect, useRef } from "react";
import { sessionApi } from "@/api/sessions";

const PAUSE_MS = 700; // ? a snapshot after each pause in typing...
const MAX_WAIT_MS = 3000; // ? ...and at least every 3 s while typing non-stop
const FLUSH_EVERY_MS = 4000;
const MAX_QUEUE = 200;

/**
 * Records this person's own edits for the session's code replay.
 *
 * Snapshots (the whole code + time) are queued and sent in batches every few
 * seconds, so typing never waits for the network. Only local edits are
 * recorded: code received from the partner is recorded by the partner's browser.
 * `clockOffset` (server time minus this computer's time) puts both people's
 * snapshots on the server's clock, so they interleave correctly in the replay.
 */
const useReplayRecorder = ({ sessionId, enabled, clockOffset = 0 }) => {
  const queue = useRef([]);
  const pending = useRef(null);
  const pauseTimer = useRef(null);
  const firstPendingAt = useRef(null);

  const takeSnapshot = useCallback(() => {
    clearTimeout(pauseTimer.current);
    firstPendingAt.current = null;
    if (!pending.current) return;
    queue.current.push(pending.current);
    if (queue.current.length > MAX_QUEUE) queue.current.shift();
    pending.current = null;
  }, []);

  const flush = useCallback(async () => {
    takeSnapshot();
    if (!sessionId || queue.current.length === 0) return;
    const batch = queue.current.splice(0, 60);
    try {
      await sessionApi.saveSnapshots({ id: sessionId, snapshots: batch });
    } catch {
      // ? put them back and try again on the next flush
      queue.current.unshift(...batch);
    }
  }, [sessionId, takeSnapshot]);

  // ? send on a timer, and once more when leaving the page
  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(flush, FLUSH_EVERY_MS);
    return () => {
      clearInterval(interval);
      flush();
    };
  }, [enabled, flush]);

  const record = useCallback(
    (code, language) => {
      if (!enabled) return;
      pending.current = { at: Date.now() + clockOffset, code, language };

      if (!firstPendingAt.current) firstPendingAt.current = Date.now();
      if (Date.now() - firstPendingAt.current >= MAX_WAIT_MS) {
        takeSnapshot();
        return;
      }
      clearTimeout(pauseTimer.current);
      pauseTimer.current = setTimeout(takeSnapshot, PAUSE_MS);
    },
    [enabled, clockOffset, takeSnapshot],
  );

  return { record, flush };
};

export default useReplayRecorder;

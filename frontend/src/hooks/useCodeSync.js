import { useCallback, useEffect, useRef } from "react";
import toast from "react-hot-toast";

const SEND_DELAY_MS = 300;
// ? Stream limits a custom event to 5 KB; keep a margin for the JSON around it
const MAX_SYNC_LENGTH = 4500;

/**
 * Keeps the code editor the same for both people in a session.
 *
 * It sends small "custom events" over the Stream video call we already have,
 * so no extra WebSocket server is needed:
 * - "code-update": the code or language changed (debounced while typing)
 * - "code-output": someone ran the code, so both see the output
 *
 * Only real local edits are sent (shareCode is called from the editor's
 * onChange), never code we just received or the starter code loaded on open,
 * so a late joiner can't overwrite the host's work. When someone joins, the
 * host sends them the current code. The last write wins; that is enough for a
 * 2-person interview (an editor for many people would use a CRDT such as Yjs).
 */
const useCodeSync = ({
  call,
  myUserId,
  isHost,
  code,
  language,
  onRemoteCode,
  onRemoteOutput,
  onRemoteTestResults,
}) => {
  const lastRemoteCode = useRef(null);
  const warnedTooLong = useRef(false);
  const timer = useRef(null);

  // ! the newest values and callbacks, without re-subscribing on every render
  const latest = useRef({ code, language, onRemoteCode, onRemoteOutput, onRemoteTestResults });
  useEffect(() => {
    latest.current = { code, language, onRemoteCode, onRemoteOutput, onRemoteTestResults };
  });

  const send = useCallback(
    (payload) =>
      call?.sendCustomEvent(payload).catch((error) =>
        console.error("Code sync failed:", error),
      ),
    [call],
  );

  // ! receive
  useEffect(() => {
    if (!call) return;

    const unsubscribeCustom = call.on("custom", (event) => {
      if (event.user?.id === myUserId) return; // ? our own event
      const data = event.custom || {};

      if (data.type === "code-update") {
        lastRemoteCode.current = data.code;
        latest.current.onRemoteCode?.(data.code, data.language);
      }
      if (data.type === "code-output") {
        latest.current.onRemoteOutput?.(data.output, event.user?.name);
      }
      if (data.type === "test-results") {
        latest.current.onRemoteTestResults?.(data.submission, event.user?.name);
      }
    });

    // ? someone (re)joined: the host sends them the current code right away
    const unsubscribeJoin = call.on("call.session_participant_joined", (event) => {
      if (!isHost || event.participant?.user?.id === myUserId) return;
      const { code: current, language: currentLanguage } = latest.current;
      if (current.length <= MAX_SYNC_LENGTH) {
        send({ type: "code-update", code: current, language: currentLanguage });
      }
    });

    return () => {
      unsubscribeCustom();
      unsubscribeJoin();
      clearTimeout(timer.current);
    };
  }, [call, myUserId, isHost, send]);

  // ! send a local edit (debounced while typing)
  const shareCode = useCallback(
    (newCode, newLanguage) => {
      if (!call || newCode === lastRemoteCode.current) return;

      if (newCode.length > MAX_SYNC_LENGTH) {
        if (!warnedTooLong.current) {
          toast.error("Code is too long to share live; run it to show the output.");
          warnedTooLong.current = true;
        }
        return;
      }
      warnedTooLong.current = false;

      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => send({ type: "code-update", code: newCode, language: newLanguage }),
        SEND_DELAY_MS,
      );
    },
    [call, send],
  );

  // ? share a run's result with the other person
  const shareOutput = useCallback(
    (output) =>
      send({
        type: "code-output",
        output: {
          ...output,
          output: output.output?.slice(0, 2000),
          error: output.error?.slice(0, 2000),
        },
      }),
    [send],
  );

  // ? share a Submit's test results (trimmed to stay under Stream's 5 KB limit)
  const shareTestResults = useCallback(
    (submission) =>
      send({
        type: "test-results",
        submission: {
          ...submission,
          error: submission.error?.slice(0, 800),
          ownOutput: undefined,
          results: submission.results?.map((r) => ({
            index: r.index,
            sample: r.sample,
            passed: r.passed,
            error: r.error?.slice(0, 150),
          })),
        },
      }),
    [send],
  );

  return { shareCode, shareOutput, shareTestResults };
};

export default useCodeSync;

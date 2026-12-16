import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { sessionApi } from "@/api/sessions";

// ? shorter blips (a notification stealing focus for a moment) aren't reported
const MIN_AWAY_MS = 1500;

const seconds = (ms) => `${Math.max(1, Math.round(ms / 1000))} s`;
const AWAY_TEXT = { tab: "switched to another tab", window: "left the browser window" };

/**
 * Focus mode, when the host turned it on for the session.
 *
 * Candidate: asked to go fullscreen. Leaving the tab or the window (for more
 * than 1.5 s) or leaving fullscreen shows them a warning, tells the interviewer
 * right away (a Stream custom event on the call), and is saved to the session
 * when they come back, with how long they were away.
 *
 * Interviewer: gets a toast for each alert; the full list is on the report.
 * This can't stop someone using a second device: it makes leaving visible.
 */
const useFocusMode = ({ enabled, isCandidate, call, sessionId, myUserId }) => {
  const [started, setStarted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(() => !!document.fullscreenElement);
  const [fullscreenBlocked, setFullscreenBlocked] = useState(false);

  const awaySince = useRef(null);
  const awayType = useRef("window");
  const announceTimer = useRef(null);
  const latest = useRef({ call, sessionId });
  useEffect(() => {
    latest.current = { call, sessionId };
  });

  const tracking = enabled && isCandidate && started;

  // ? live alert to the interviewer (best effort: the saved event is the record)
  const alertInterviewer = useCallback((alert) => {
    latest.current.call
      ?.sendCustomEvent({ type: "focus-alert", ...alert })
      .catch((error) => console.error("Focus alert failed:", error));
  }, []);

  const save = useCallback((type, durationMs = 0) => {
    sessionApi
      .addFocusEvent({ id: latest.current.sessionId, type, durationMs })
      .catch((error) => console.error("Saving focus event failed:", error));
  }, []);

  const enterFullscreen = useCallback(async () => {
    setStarted(true);
    try {
      await document.documentElement.requestFullscreen();
      setFullscreenBlocked(false);
    } catch {
      // ? some browsers (iPhone Safari) have no fullscreen: tab tracking still works
      setFullscreenBlocked(true);
      toast("Fullscreen isn't available in this browser. Leaving this tab is still reported.");
    }
  }, []);

  // ! candidate: leaving and coming back
  useEffect(() => {
    if (!tracking) return;

    const isAway = () => document.hidden || !document.hasFocus();

    const leave = () => {
      if (awaySince.current !== null) {
        if (document.hidden) awayType.current = "tab";
        return;
      }
      awaySince.current = Date.now();
      awayType.current = document.hidden ? "tab" : "window";
      // ? tell the interviewer only if it lasts, not for a split-second blip
      announceTimer.current = setTimeout(
        () => alertInterviewer({ kind: "left", away: awayType.current }),
        MIN_AWAY_MS,
      );
    };

    const back = () => {
      if (awaySince.current === null || isAway()) return;
      const durationMs = Date.now() - awaySince.current;
      awaySince.current = null;
      clearTimeout(announceTimer.current);
      if (durationMs < MIN_AWAY_MS) return;

      save(awayType.current, durationMs);
      alertInterviewer({ kind: "returned", away: awayType.current, durationMs });
      toast.error(
        `Focus mode: you ${AWAY_TEXT[awayType.current]} for ${seconds(durationMs)}. Your interviewer can see this.`,
        { duration: 6000 },
      );
    };

    const onVisibility = () => (document.hidden ? leave() : back());

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
      clearTimeout(announceTimer.current);
    };
  }, [tracking, alertInterviewer, save]);

  // ! candidate: leaving fullscreen (Esc, or a browser shortcut)
  useEffect(() => {
    const onChange = () => {
      const now = !!document.fullscreenElement;
      setIsFullscreen(now);
      if (!now && tracking && !fullscreenBlocked) {
        save("fullscreen-exit");
        alertInterviewer({ kind: "fullscreen-exit" });
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [tracking, fullscreenBlocked, save, alertInterviewer]);

  // ? leave fullscreen when the session page closes
  useEffect(
    () => () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
    [],
  );

  // ! interviewer: a toast for each live alert
  useEffect(() => {
    if (!enabled || isCandidate || !call) return;
    return call.on("custom", (event) => {
      if (event.user?.id === myUserId) return;
      const data = event.custom || {};
      if (data.type !== "focus-alert") return;
      const name = event.user?.name || "The candidate";

      if (data.kind === "left") {
        toast(`${name} ${AWAY_TEXT[data.away] || "left the interview"}`, { icon: "👀" });
      } else if (data.kind === "returned") {
        toast(`${name} is back after ${seconds(data.durationMs || 0)}`, { icon: "↩️" });
      } else if (data.kind === "fullscreen-exit") {
        toast(`${name} left fullscreen`, { icon: "👀" });
      }
    });
  }, [enabled, isCandidate, call, myUserId]);

  // ? the candidate must (re)enter fullscreen before coding
  const needsFullscreen =
    enabled && isCandidate && (!started || (!isFullscreen && !fullscreenBlocked));

  return { needsFullscreen, hasStarted: started, enterFullscreen };
};

export default useFocusMode;

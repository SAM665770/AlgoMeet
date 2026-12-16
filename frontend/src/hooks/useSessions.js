import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { codeApi, sessionApi } from "@/api/sessions";

const errorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export const useCreateSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["createSession"],
    mutationFn: sessionApi.createSession,
    onSuccess: () => {
      toast.success("Session created successfully!");
      // ? the new session should appear in the "Live sessions" list
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
    },
    onError: (error) =>
      toast.error(errorMessage(error, "Failed to create session")),
  });
};

export const useActiveSessions = () =>
  useQuery({
    queryKey: ["activeSessions"],
    queryFn: sessionApi.getActiveSessions,
    refetchInterval: 10000, // ? the lobby stays fresh without a page reload
  });

export const useMyRecentSessions = () =>
  useQuery({
    queryKey: ["myRecentSessions"],
    queryFn: sessionApi.getMyRecentSessions,
  });

export const useSessionById = (id, invite) =>
  useQuery({
    queryKey: ["session", id],
    queryFn: () => sessionApi.getSessionById(id, invite),
    enabled: !!id,
    // ? poll so the participant notices when the host ends the session
    refetchInterval: 5000,
  });

export const useJoinSession = () =>
  useMutation({
    mutationKey: ["joinSession"],
    mutationFn: sessionApi.joinSession,
    onSuccess: () => toast.success("Joined session successfully!"),
    onError: (error) =>
      toast.error(errorMessage(error, "Failed to join session")),
  });

// ? saved quietly while typing; only failures are shown
export const useUpdateNotes = () =>
  useMutation({
    mutationKey: ["updateNotes"],
    mutationFn: sessionApi.updateNotes,
    onError: (error) => toast.error(errorMessage(error, "Couldn't save your notes")),
  });

export const useReplay = (id) =>
  useQuery({
    queryKey: ["replay", id],
    queryFn: () => sessionApi.getReplay(id),
    enabled: !!id,
  });

export const useRecordings = (id) =>
  useQuery({
    queryKey: ["recordings", id],
    queryFn: () => sessionApi.getRecordings(id),
    enabled: !!id,
    // ? Stream needs a minute or two to process a recording after the call
    refetchInterval: 30000,
  });

export const useGenerateScorecard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["generateScorecard"],
    mutationFn: sessionApi.generateScorecard,
    onSuccess: (_, id) => {
      toast.success("AI draft ready: review it before saving");
      queryClient.invalidateQueries({ queryKey: ["session", id] });
    },
    onError: (error) =>
      toast.error(errorMessage(error, "Couldn't draft the scorecard")),
  });
};

export const useSaveScorecard = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["saveScorecard"],
    mutationFn: sessionApi.saveScorecard,
    onSuccess: (_, { id }) => {
      toast.success("Scorecard saved");
      queryClient.invalidateQueries({ queryKey: ["session", id] });
    },
    onError: (error) => toast.error(errorMessage(error, "Couldn't save the scorecard")),
  });
};

export const useEndSession = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["endSession"],
    mutationFn: sessionApi.endSession,
    onSuccess: () => {
      toast.success("Session ended successfully!");
      queryClient.invalidateQueries({ queryKey: ["activeSessions"] });
      queryClient.invalidateQueries({ queryKey: ["myRecentSessions"] });
    },
    onError: (error) =>
      toast.error(errorMessage(error, "Failed to end session")),
  });
};

// ? practice progress as { [problemId]: { solved, attempts, solvedAt } };
// ? ProblemPage refreshes it after each Submit
export const useProblemProgress = () =>
  useQuery({
    queryKey: ["problemProgress"],
    queryFn: codeApi.getProgress,
    select: (data) =>
      Object.fromEntries(data.progress.map((p) => [p.problemId, p])),
  });

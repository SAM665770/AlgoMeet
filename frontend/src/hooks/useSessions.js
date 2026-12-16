import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { sessionApi } from "@/api/sessions";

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

export const useSessionById = (id) =>
  useQuery({
    queryKey: ["session", id],
    queryFn: () => sessionApi.getSessionById(id),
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

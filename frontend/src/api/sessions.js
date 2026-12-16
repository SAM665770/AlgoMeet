import axiosInstance from "@/lib/axios";

// ! every backend call in one place; hooks and pages never build URLs themselves
export const sessionApi = {
  createSession: async (data) => {
    const response = await axiosInstance.post("/session", data);
    return response.data;
  },

  getActiveSessions: async () => {
    const response = await axiosInstance.get("/session/active");
    return response.data;
  },

  getMyRecentSessions: async () => {
    const response = await axiosInstance.get("/session/my-recent");
    return response.data;
  },

  // ? invite: the code from a private session's link (?invite=...)
  getSessionById: async (id, invite) => {
    const response = await axiosInstance.get(`/session/${id}`, {
      params: invite ? { invite } : undefined,
    });
    return response.data;
  },

  joinSession: async ({ id, invite }) => {
    const response = await axiosInstance.post(`/session/${id}/join`, { invite });
    return response.data;
  },

  endSession: async (id) => {
    const response = await axiosInstance.post(`/session/${id}/end`);
    return response.data;
  },

  getStreamToken: async () => {
    const response = await axiosInstance.get("/chats/token");
    return response.data;
  },

  // ? interview report
  updateNotes: async ({ id, notes }) => {
    const response = await axiosInstance.patch(`/session/${id}/notes`, { notes });
    return response.data;
  },

  addFocusEvent: async ({ id, type, durationMs }) => {
    const response = await axiosInstance.post(`/session/${id}/focus-events`, { type, durationMs });
    return response.data;
  },

  saveSnapshots: async ({ id, snapshots }) => {
    const response = await axiosInstance.post(`/session/${id}/snapshots`, { snapshots });
    return response.data;
  },

  getReplay: async (id) => {
    const response = await axiosInstance.get(`/session/${id}/replay`);
    return response.data;
  },

  getRecordings: async (id) => {
    const response = await axiosInstance.get(`/session/${id}/recordings`);
    return response.data;
  },

  generateScorecard: async (id) => {
    const response = await axiosInstance.post(`/session/${id}/scorecard/generate`);
    return response.data;
  },

  saveScorecard: async ({ id, scorecard }) => {
    const response = await axiosInstance.put(`/session/${id}/scorecard`, { scorecard });
    return response.data;
  },
};

export const codeApi = {
  // ? the backend forwards the code to Judge0 and returns { success, output, error }
  runCode: async ({ language, code }) => {
    const response = await axiosInstance.post("/code/run", { language, code });
    return response.data;
  },

  // ? runs the problem's server-side tests (hidden ones included): { submission }
  submitCode: async ({ language, code, problemId, sessionId }) => {
    const response = await axiosInstance.post("/code/submit", {
      language,
      code,
      problemId,
      sessionId,
    });
    return response.data;
  },

  // ? the signed-in user's practice progress: { progress: [{ problemId, solved, ... }] }
  getProgress: async () => {
    const response = await axiosInstance.get("/code/progress");
    return response.data;
  },
};

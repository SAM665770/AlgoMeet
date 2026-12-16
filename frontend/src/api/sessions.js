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

  getSessionById: async (id) => {
    const response = await axiosInstance.get(`/session/${id}`);
    return response.data;
  },

  joinSession: async (id) => {
    const response = await axiosInstance.post(`/session/${id}/join`);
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
};

export const codeApi = {
  // ? the backend forwards the code to Judge0 and returns { success, output, error }
  runCode: async ({ language, code }) => {
    const response = await axiosInstance.post("/code/run", { language, code });
    return response.data;
  },
};

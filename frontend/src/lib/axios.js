import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // ? by adding this field browser will send the cookie to server automatically on every single request
});

// ! also send Clerk's session token as "Authorization: Bearer ...". The cookie
// ! only reaches the API when both are on the same site; the header always does.
// ? window.Clerk is set by <ClerkProvider>; getToken() refreshes the short-lived token
axiosInstance.interceptors.request.use(async (config) => {
  const token = await window.Clerk?.session?.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default axiosInstance;

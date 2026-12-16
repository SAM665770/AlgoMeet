// ! read every environment variable in one place, so a missing one is reported
// ! at start-up instead of failing later inside a request
const REQUIRED = [
  "MONGO_URL",
  "CLIENT_URL",
  "CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "STREAM_API_KEY",
  "STREAM_API_SECRET",
];

const missing = REQUIRED.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
}

export const ENV = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGO_URL: process.env.MONGO_URL,
  CLIENT_URL: process.env.CLIENT_URL,
  STREAM_API_KEY: process.env.STREAM_API_KEY,
  STREAM_API_SECRET: process.env.STREAM_API_SECRET,
  // ? Judge0 runs the code; the public CE instance needs no key. To use the
  // ? RapidAPI plan instead, set JUDGE0_URL to its host and JUDGE0_API_KEY.
  JUDGE0_URL: process.env.JUDGE0_URL || "https://ce.judge0.com",
  JUDGE0_API_KEY: process.env.JUDGE0_API_KEY || "",
  // ? AI scorecard (optional): free key from https://aistudio.google.com/apikey.
  // ? Without it the app works and the scorecard says it isn't set up.
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.8-flash",
};

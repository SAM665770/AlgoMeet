import "dotenv/config";
import express from "express";
import path from "path";
import { serve } from "inngest/express";
import { inngest, functions } from "./lib/inngest.js";
import { clerkMiddleware } from "@clerk/express";
import cors from "cors";
import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import chatRoutes from "./routes/chat.route.js";
import sessionRoutes from "./routes/session.route.js";
import codeRoutes from "./routes/code.route.js";

const app = express();

const __dirname = path.resolve();

// ! middlewares
app.use(express.json());
app.use(
  cors({
    origin: ENV.CLIENT_URL,
    credentials: true, // ? server allows browser to include cookies in request
  }),
);
app.use("/api/inngest", serve({ client: inngest, functions }));
app.use(clerkMiddleware()); // ? this add auth field to request object: req.auth()

app.get("/health", (req, res) => {
  res.status(200).json({ message: "api is up and running" });
});

app.use("/api/chats", chatRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/code", codeRoutes);

// ! production: the backend also serves the built React app (one deployment)
if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  // ? any route that isn't /api/* returns index.html, so React Router handles it
  app.get("/{*any}", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

// ! error handler: must come after the routes, or it never sees their errors
app.use((err, req, res, next) => {
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  const message =
    ENV.NODE_ENV === "production" ? "Internal Server Error" : err.message;
  res.status(statusCode).json({ message });
});

connectDB()
  .then(() => {
    app.listen(ENV.PORT, () => {
      console.log(`Server running on http://localhost:${ENV.PORT}`);
    });
  })
  .catch((err) => console.log("💥Error starting the server:", err));

# AlgoMeet

**Code together, learn together.** AlgoMeet is a platform for 1-on-1 coding interviews and pair programming: two people join a session, see and talk to each other over video, chat, and solve a problem in a **shared code editor** that runs JavaScript, Python and Java.

## Features

- **Sign in** with Clerk (email or social login).
- **Practice alone**: pick a problem, write code in a Monaco editor (the editor VS Code uses), **Run** it, or **Submit** it against all test cases, hidden ones included. Solved and attempted problems are marked on the Problems page, with progress per difficulty.
- **Hidden test cases, graded on the server**: the browser only ever sees the example tests; hidden tests report passed / failed, never their answers.
- **Sessions (1-on-1 rooms)**:
  - the host creates a session for a problem and a length (30 / 45 / 60 min); it shows up live on everyone's dashboard;
  - **private by default**: only someone with the host's invite link can see or join it (public sessions show in everyone's lobby);
  - one other person can join (the join is atomic, so two people can't both grab the last seat);
  - video call, chat and recording (Stream);
  - **shared editor**: both people see the same code, language, run output and test results in real time;
  - **session timer** from when the partner joins, on the server's clock, with a 5-minute warning;
  - **private interviewer notes**, saved as the host types and never sent to the candidate;
  - **focus mode** (the host's choice): the candidate works in fullscreen; switching tabs, leaving the window or exiting fullscreen warns them, alerts the interviewer live, and is logged on the report;
  - sessions everyone left without ending are closed automatically after 10 minutes;
  - only the host can end the session.
- **Interview report** after every session:
  - **code replay**: play back how the code was written, step by step, with who typed what;
  - the test results and every submission;
  - the focus mode log (host only): what happened, when, and for how long;
  - **recordings** of the call;
  - an **AI scorecard** (Google Gemini) drafted from the code, tests, chat and notes, which the interviewer edits and saves.
- **Dashboard**: live sessions (Join / Rejoin / Full), your completed sessions with their reports, and counts.
- Light and dark theme.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, shadcn/ui, TanStack Query, React Router, Monaco editor, react-resizable-panels |
| Backend | Node.js, Express 5, Mongoose (MongoDB) |
| Auth | Clerk (frontend sign-in; backend `clerkMiddleware` + `getAuth`, Bearer token) |
| Video and chat | Stream Video + Stream Chat |
| Background jobs | Inngest (Clerk user-created / user-deleted events) |
| Code execution | Judge0, called by our backend (runs and hidden tests) |
| AI | Google Gemini (`@google/genai`, structured JSON output) for the scorecard |

## Architecture

```
 Browser (React)                          Backend (Express)                    Services
 ───────────────                          ─────────────────                    ────────
 Clerk sign-in ─────────── Bearer token ─► clerkMiddleware + protectRoute ───► Clerk
 TanStack Query ── /api/session ────────► session controller ───────────────► MongoDB
                  /api/chats/token ─────► Stream token for the clerkId ─────► Stream
                  /api/code/run ────────► Judge0 proxy (rate limited) ──────► Judge0
 Stream Video SDK ◄──── video call + custom events (shared editor) ─────────► Stream
 Stream Chat SDK  ◄──── chat channel (same id as the call) ─────────────────► Stream

 Clerk ── user.created / user.deleted ─► Inngest ─► /api/inngest ─► MongoDB + Stream user
```

- **One id everywhere.** The Clerk user id is also the Stream user id. A Clerk token tells the backend who you are, and the backend signs a Stream token for that same id.
- **A session = one MongoDB document + one Stream video call + one Stream chat channel**, all keyed by the session's `callId`.
- **MongoDB is the source of truth** for who is in a session and whether it is active. Stream is the real-time layer.

## API

All routes need a signed-in user, except `/health` and `/api/inngest`.

| Method | Route | What it does |
|---|---|---|
| POST | `/api/session` | Create a session (`problemTitle`, `difficulty`, `durationMinutes`, `focusMode`, `isPrivate`): DB row + Stream call + chat channel; deletes the DB row again if Stream fails |
| GET | `/api/session/active` | Up to 20 active sessions, newest first: public ones plus private ones you're in |
| GET | `/api/session/my-recent` | Your 20 most recent completed sessions |
| GET | `/api/session/:id` | One session with its host and participant (private: members, or `?invite=<code>`) |
| POST | `/api/session/:id/join` | Join as the participant (atomic: only if active, empty, not your own, and with the right `invite` if private) |
| POST | `/api/session/:id/focus-events` | Candidate only, focus mode: record leaving the tab, window or fullscreen |
| POST | `/api/session/:id/end` | Host only: mark completed, end the Stream call (recordings kept) and freeze the chat |
| PATCH | `/api/session/:id/notes` | Host only: save private notes |
| POST | `/api/session/:id/snapshots` | Host or participant: save a batch of code snapshots for the replay |
| GET | `/api/session/:id/replay` | Host or participant: all snapshots in time order |
| GET | `/api/session/:id/recordings` | Host or participant: the call's recordings (fresh signed links) |
| POST | `/api/session/:id/scorecard/generate` | Host only: AI draft of the scorecard (at most 3 per session) |
| PUT | `/api/session/:id/scorecard` | Host only: save the reviewed scorecard |
| GET | `/api/chats/token` | Stream token for the signed-in user |
| POST | `/api/code/run` | Run code (`language`, `code`) on Judge0; 10 runs a minute per user |
| POST | `/api/code/submit` | Run code against the problem's tests, hidden ones included (`problemId`, optional `sessionId` to save it); in practice it updates your progress |
| GET | `/api/code/progress` | Your practice progress: `problemId`, `solved`, `solvedAt`, `attempts` per problem |
| GET | `/health` | Health check |

## Running it locally

You need free accounts on [Clerk](https://clerk.com), [MongoDB Atlas](https://www.mongodb.com/atlas) and [Stream](https://getstream.io); [Inngest](https://www.inngest.com) is optional locally.

1. **Backend**
   ```bash
   cd backend
   cp .env.example .env      # fill in the keys
   npm install
   npm run dev               # http://localhost:3000
   ```
2. **Frontend**
   ```bash
   cd frontend
   cp .env.example .env      # Clerk publishable key, API URL, Stream API key
   npm install
   npm run dev               # http://localhost:5173
   ```
3. **Inngest (optional locally):** `npx inngest-cli@latest dev`. Without it, the backend creates a new user on their first request instead.
4. To try a session, sign in with two different accounts, for example in a normal window and a private window. Sessions are private by default: copy the invite link from the session header into the second window.
5. **Tests:** `cd backend && npm test` (unit tests, plus known-good solutions run through the test harness with real Node, Python and Java when installed). `node tools/problems/generate.mjs --check` checks the generated problem files.

## CI

GitHub Actions (`.github/workflows/`):
- **CI**, on every pull request and push to `main`: backend tests (with Python and Java installed), frontend lint and build, and the generated-problems check.
- **Keep the API awake**: pings `/health` every 10 minutes from 07:30 to 00:30 IST, so Render's free plan doesn't sleep (a cold start takes about 50 seconds). It can also be run by hand from the Actions tab before a demo.

## Deploying

The live app runs as two services: the React app on **Vercel** and the API on **Render**.

**Frontend (Vercel):** project root `frontend`. Set `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_STREAM_API_KEY` and `VITE_API_URL=https://<your-api>.onrender.com/api`. `frontend/vercel.json` sends every route to `index.html`, so React Router handles deep links like `/dashboard`.

**Backend (Render):** root directory `backend`, build `npm install`, start `npm start`. Set everything in `backend/.env.example`, with `NODE_ENV=production` and `CLIENT_URL` set to the Vercel URL (CORS allows only that origin). Requests carry the Clerk token as a `Bearer` header, so auth works across the two domains.

**Alternative, one service:** the root `package.json` builds the frontend and starts the backend, which then also serves the React build (`npm run build`, `npm start`, `VITE_API_URL=/api`). One URL and no CORS, but the frontend can't be served from a CDN.

**Inngest (optional):** connect the app at `https://<your-api>/api/inngest`, and send Clerk's `user.created` and `user.deleted` events to Inngest. Without it, users are created on their first request.

## Project structure

```
backend/src
  index.js                Express app: middleware, routes, production static files
  lib/                    env, db, stream, inngest, judge0, testHarness, scorecard (Gemini)
  data/problemTests.js    every problem's test cases, hidden ones included (server only)
  middlewares/            protectRoute (Clerk auth + load or create the Mongo user)
  models/                 User, Session, CodeSnapshot
  controllers/, routes/   session (+ notes, replay, recordings, scorecard), chat (Stream token), code (run, submit)
frontend/src
  pages/                  Home, Dashboard, Problems, Problem (practice), Session, SessionReport
  components/             dashboard cards, editor, output + tests + notes, timer, video call + chat, replay, scorecard
  hooks/                  useSessions (TanStack Query), useStreamClient, useCodeSync, useReplayRecorder, useTheme
  api/, lib/              API calls, axios (adds the Clerk token), Stream client, code runner
  data/problems.js        problems, starter code and the examples' expected output
tools/problems
  defs.mjs                45 of the 50 problems, written once, each with a reference solution
  generate.mjs            checks the references against the examples, computes the hidden
                          answers, writes frontend/src/data/moreProblems.js and
                          backend/src/data/moreProblemTests.js
```

**Adding a problem:** add it to `tools/problems/defs.mjs` (description, signature, examples, hidden inputs, a JavaScript reference solution), then run `node tools/problems/generate.mjs`. Starter code for all three languages and the hidden tests' answers are generated; the script stops if the reference solution disagrees with an example.

More notes: [backend/README.md](backend/README.md) (user sync and the join race condition) and [docs/INTERVIEW_PREP.md](docs/INTERVIEW_PREP.md).

Based on [talent-iq](https://github.com/burakorkmez/talent-iq) by Burak Orkmez; rebuilt with shadcn/ui and extended with a shared editor, a server-side code runner with hidden tests, code replay, a session timer, private notes, kept recordings, an AI scorecard, an atomic join, Stream rollback and an auth fallback.

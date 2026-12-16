# AlgoMeet: interview prep

Read this top to bottom once, then use the question list to practise out loud. File paths point to the code to open if they ask you to show something.

---

## 1. The pitch

**30 seconds:**
> AlgoMeet is a platform for 1-on-1 coding interviews and pair programming. You create a session for a problem, someone joins from the dashboard, and you both get a video call, a chat and a shared code editor that runs JavaScript, Python and Java. It's a React and Express app with MongoDB; Clerk handles sign-in, Stream handles video and chat, Inngest syncs users in the background, and Judge0 runs the code.

**Be upfront about its origin** (interviewers often find tutorial projects anyway, and honesty reads well):
> I started from an open-source tutorial project, talent-iq, to learn the stack, then rebuilt the UI with shadcn and extended it. The parts I'm proudest of are making the join atomic to fix a race condition, adding a shared editor so both people actually see the same code, and moving code execution to the backend when the public runner the tutorial used shut down.

---

## 2. How it works, flow by flow

### Sign-up and user sync
1. The user signs up with **Clerk** in the browser.
2. Clerk sends a `user.created` event to **Inngest**, which calls our backend at `/api/inngest`.
3. The `syncUser` function (`backend/src/lib/inngest.js`) saves the user in **MongoDB** and creates the same user in **Stream** (`upsertStreamUser`).
4. **Fallback:** if the event hasn't arrived yet when the user makes their first API call, `protectRoute` creates the user from Clerk itself (`backend/src/middlewares/protectRoute.middleware.js`). It uses an **upsert** (`findOneAndUpdate` with `$setOnInsert`), so if Inngest and the fallback run at the same moment, there's still only one user.

**Key idea:** the Clerk user id is the Stream user id, so all three systems agree on who someone is. MongoDB `_id`s are only used inside our own data.

### Every API request (auth)
1. `frontend/src/lib/axios.js` adds `Authorization: Bearer <Clerk token>` to every request (`window.Clerk.session.getToken()`; tokens are short-lived and refreshed by Clerk).
2. `clerkMiddleware()` verifies the token; `requireAuth()` rejects anyone signed out.
3. `protectRoute` loads the Mongo user by `clerkId` and puts it on `req.user`.

### Creating a session
`POST /api/session` (`backend/src/controllers/session.controller.js`, `createSession`):
1. Generates a unique `callId`.
2. Saves the session in MongoDB (host = me, status `active`).
3. Creates the Stream **video call** and the Stream **chat channel**, both with that `callId`.
4. **If Stream fails, it deletes the MongoDB row again** (a manual rollback), so there's never a session in the lobby that nobody can actually join.

### Joining (the race condition story)
`POST /api/session/:id/join`: one atomic `findOneAndUpdate` with all the conditions in the filter:
```js
{ _id: id, status: "active", participant: null, host: { $ne: userId } }
```
MongoDB checks and writes in one step, so if two people click Join at the same time, only one matches; the other gets `null` and a clear error. The first version did read → check → write, and the second person could overwrite the first. (Full story in `backend/README.md`.)

### Connecting video and chat
`frontend/src/hooks/useStreamClient.js`:
1. Gets a Stream token from `GET /api/chats/token` (the backend signs it with the Stream secret; the secret never reaches the browser).
2. Joins the Stream **video call** and watches the **chat channel**, both by `callId`.
3. Cleans up on leave (leave call, disconnect chat).
4. It depends on `callId` and status, not the whole session object. The session is polled every 5 s, and depending on the object would leave and rejoin the call every 5 s.

### The shared editor
`frontend/src/hooks/useCodeSync.js`:
- Uses Stream video's **custom events** (`call.sendCustomEvent`) on the call we already have, so no extra WebSocket server is needed.
- `code-update`: sent when **you** type or change language (debounced 300 ms). Code received from your partner is applied without being sent back, otherwise the two browsers would echo forever.
- When the partner joins, the **host sends the current code**, so a late joiner doesn't start from the blank starter.
- `code-output`: when someone runs the code, both see the output.
- **Conflict handling: last write wins.** Fine for two people taking turns; for many people typing at once you'd use a CRDT like Yjs (see questions).
- Stream limits custom events to 5 KB, so very long code isn't synced (the user gets a message).

### Running code
1. The browser calls `POST /api/code/run` (`frontend/src/lib/codeRunner.js` → `backend/src/controllers/code.controller.js`).
2. The backend validates the language and size, applies a **rate limit of 10 runs a minute per user**, and forwards the code to **Judge0** (`backend/src/lib/judge0.js`).
3. Judge0 runs it in a sandbox and returns stdout, stderr, compile errors and a status.
4. **Java detail:** Judge0 always runs a class called `Main`, but the starter code uses `class Solution` (like LeetCode), so the backend adds a tiny `Main` that calls `Solution.main`.
5. On the practice page, the output is compared to the problem's expected output (spacing-insensitive), and passing triggers confetti.

**Why the backend and not the browser?** The tutorial called the public Piston API from the browser. It became whitelist-only in February 2026, so it stopped working. Going through our backend means: keys (if we move to a paid plan) never reach the browser, the provider can be swapped in one file, and we can rate-limit and validate.

### Ending a session
`POST /api/session/:id/end`, host only:
1. Marks the session `completed` in MongoDB **first** (the source of truth).
2. Then deletes the Stream call and channel. If that fails, it's logged but the request still succeeds, because the session is already over in our database.
3. The participant's page polls the session every 5 s, sees `completed`, and goes back to the dashboard.

---

## 3. Design decisions and trade-offs

| Decision | Why | Trade-off / alternative |
|---|---|---|
| **Clerk** for auth | Secure sign-in, social login and sessions without storing passwords | A paid dependency; alternative: own JWT auth with bcrypt |
| **Inngest** for user sync | Webhooks get retries and logs; if MongoDB is down, the event is retried instead of lost | One more service; I added the `protectRoute` fallback so local dev works without it |
| **Stream** for video and chat | WebRTC is hard (TURN servers, scaling); Stream handles it | Vendor lock-in and cost; alternative: self-hosted LiveKit or plain WebRTC + Socket.IO |
| **Shared editor over Stream custom events** | Reuses the existing connection; no extra server | 5 KB limit, last write wins; a CRDT (Yjs) handles simultaneous typing |
| **MongoDB** | Flexible documents; a session is naturally one document | Relations (host, participant) need `populate`; Postgres would work equally well |
| **Atomic `findOneAndUpdate`** for join | Prevents the double-join race | None really; this is the standard fix |
| **TanStack Query** | Caching, loading/error states, polling and invalidation for free | Polling every 5 s is simple but wasteful; WebSocket push would be better at scale |
| **Polling for "session ended"** | Simple and reliable | Up to 5 s delay; could use a Stream call event instead |
| **Code runs on Judge0 via backend** | Sandboxed, multi-language, keys stay server-side | Depends on the public instance; self-hosting Judge0 needs Docker and a privileged VM |
| **Frontend on Vercel, API on Render** | Pages come from a CDN and load fast even when the free API is asleep; each part deploys on its own | Two URLs, so CORS must allow the Vercel origin; the backend can also serve the React build as one service instead |

---

## 4. Questions you'll probably get (with answers)

**Walk me through what happens when I click "Join".**
Section 2, "Joining": the frontend calls the join endpoint; one atomic MongoDB update; then the backend adds you to the chat channel; your page then gets a Stream token and joins the video call and chat.

**What was the hardest bug?**
The join race condition. Explain read-check-write vs. one atomic `findOneAndUpdate`. Also good: the editor echo loop (both browsers re-sending each other's code) and how it was solved by only sending local edits.

**How do you keep the two editors in sync? What if both type at once?**
Custom events over the Stream call, debounced 300 ms, last write wins. For simultaneous typing I'd use a CRDT like **Yjs** with `y-monaco`: it merges edits character by character so nobody's typing is lost. I didn't need it for a 2-person interview where people usually take turns.

**How is running untrusted code safe?**
It never runs on our server: Judge0 runs each submission in an isolated sandbox with time and memory limits. Our backend also limits code size (20 000 characters) and runs (10 a minute per user).

**How does authentication work between frontend and backend?**
Clerk issues a short-lived session token; axios sends it as a Bearer header; `clerkMiddleware` verifies it with Clerk's keys; `protectRoute` maps the Clerk id to our Mongo user.

**Why not store the Stream secret in the frontend?**
Anyone could then sign tokens as any user. The backend signs tokens only for the user who is signed in.

**What happens if Stream is down when creating a session?**
The MongoDB row is deleted again (rollback) and the user gets an error, so the lobby never shows a broken session.

**What if the Inngest webhook is late or fails?**
Inngest retries it; meanwhile `protectRoute` creates the user from Clerk on their first request. Upsert prevents duplicates.

**How would you scale this to many users?**
- The Express API is stateless (auth via tokens), so run several instances behind a load balancer.
- The one in-memory piece is the code-run rate limit: move it to **Redis** so all instances share it.
- Replace 5-second polling with push (Stream events or WebSockets).
- Add indexes: `Session` on `status` + `createdAt`, and on `host` / `participant` (for "my recent").
- Video and chat already scale on Stream's side.

**What would you add next?**
Yjs for real collaborative editing; hidden test cases run on the server (now the expected output is in the frontend, so it's for practice, not grading); session history with the final code saved; interviewer notes/ratings; more problems from a database instead of a JS file.

**What does TanStack Query give you here?**
Caching and loading/error states, polling the session every 5 s, refreshing the lobby every 10 s, and invalidating the lists after you create or end a session.

**Why Express 5?**
It handles errors thrown in async route handlers natively (Express 4 needed a wrapper like `express-async-handler`, which this project still uses for consistency).

**How do you deploy it?**
The React app is on Vercel (a CDN, with a rewrite so routes like `/dashboard` work on refresh), and the Express API is on Render. The frontend reads the API address from `VITE_API_URL` at build time; the backend's CORS allows only the Vercel origin; auth is a Bearer token, so no cross-site cookies are needed. Render's free tier sleeps after 15 minutes, so the first API call can take about 50 seconds. The backend can also serve the React build itself, as one service with one URL and no CORS.

---

## 5. Be careful not to claim

Your old notes in the READMEs mentioned these; they've been corrected, but don't say them from memory:
- a `useProblems` hook (problems come from `frontend/src/data/problems.js`);
- TanStack Query **Devtools** (not installed);
- **optimistic updates** / `setQueryData` (the app invalidates queries after mutations instead);
- "cookie-based sessions with `withCredentials`" as the main auth: it sends the Clerk token as a Bearer header (the cookie is still sent too).

Also don't call the editor "collaborative like Google Docs": it's shared, last-write-wins.

---

## 6. Known limitations (say them before they find them)

- Expected outputs live in the frontend, so "tests passed" is for practice; a real grader would run hidden tests on the server.
- The shared editor is last-write-wins and limited to about 4.5 KB of code.
- The public Judge0 instance can be slow or rate-limited; production would use a paid plan or self-hosted Judge0.
- The "session ended" redirect can take up to 5 seconds (polling).
- Only 5 problems, stored in a JS file.

---

## 7. Before the interview: demo checklist

1. Fill in `backend/.env` and `frontend/.env` from the `.env.example` files with your Clerk, MongoDB Atlas and Stream keys (in MongoDB Atlas, allow your current IP under Network Access).
2. Start both: `npm run dev` in `backend` and in `frontend`.
3. Sign in with **two accounts**, one in a normal window and one in a private window.
4. Practise the demo path:
   1. Problems → Two Sum → run the starter code (tests fail) → paste a solution → run (confetti).
   2. Dashboard → Create Session → Two Sum.
   3. Second window: the session appears under Live Sessions → Join.
   4. Video on both; send a chat message.
   5. Type in one editor → it appears in the other; switch to Python → both switch; Run → both see the output.
   6. Host clicks End Session → the second window returns to the dashboard; the session is under "Your Past Sessions".
5. Have the code open in VS Code at the files in section 2, in case they ask "show me".
6. If the video call fails during the demo, the editor, runner and dashboard still work; explain the Stream part from the code.

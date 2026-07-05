## User Sync with Clerk + Inngest

This code creates two **Inngest background functions** that keep MongoDB in sync with Clerk's user lifecycle events.

**How it works:**
Clerk fires webhook events → Inngest receives them → functions run automatically in the background.

---

### `syncUser`

- Triggers on `clerk/user.created`
- Extracts `id`, `email_addresses`, `first_name`, `last_name`, `image_url` from the Clerk event payload
- Maps Clerk's data to the MongoDB `User` schema and calls `User.create()`
- `email_addresses[0]?.email_address` — takes the first email with optional chaining in case it's missing

### `deleteUserFromDB`

- Triggers on `clerk/user.deleted`
- Finds the user in MongoDB by `clerkId` and removes them with `User.deleteOne()`

---

### Why `clerkId` instead of MongoDB's `_id`?

Clerk is the source of truth for auth. Storing `clerkId` lets you look up users across both systems without passing MongoDB `_id`s through Clerk.

### Why Inngest instead of a direct webhook?

Inngest provides retries, logging, and reliability out of the box — if MongoDB is down when Clerk fires the event, Inngest retries automatically instead of silently failing.

## Challenges Faced

### Challenge 1: Connecting Clerk, MongoDB, Inngest, and Stream using Webhooks

One of the early challenges I faced while building AlgoMeet was syncing user data between Clerk (our authentication service) and our MongoDB database.

When a user signed up through Clerk, the account was created successfully in Clerk. However, this information was not automatically saved in our MongoDB database. This created a problem because we needed the user records in MongoDB to manage interview sessions, store history, and connect with other services like Stream for video calling.

**To solve this, I used webhooks.**

Webhooks are automated notifications sent from one service to another when a specific event happens. In this case, Clerk sends a webhook whenever a new user is created or updated.

I integrated Inngest (a background job service) to handle these webhooks. Here is how it worked:

1. Clerk triggers a webhook event on user creation
2. Inngest receives this webhook and runs a background job asynchronously
3. The job saves (or updates) the user data in MongoDB using Mongoose
4. At the same time, it also creates the user record in Stream so that video and chat features work properly later

I implemented this using a dedicated controller and lib folder structure, with error handling, retry logic in Inngest, and Clerk middleware for security.

This approach kept the login process fast on the frontend while handling the heavier work in the background. It successfully synced user data across Clerk, MongoDB, and Stream without blocking the user experience.

**Key Learning:** It taught me the importance of decoupling authentication from core application logic using background jobs and webhooks. In the future, I might add caching (like Redis) to further improve performance at scale.

### Challenge 2: Handling Race Conditions in Session Joining

One of the critical challenges I faced while building AlgoMeet was a race condition that could occur when multiple users tried to join the same interview session at the same time.

**The Problem**

Initially, I handled session joining with separate steps. I would first fetch the session, then check if it existed, whether the user was not the host, and whether the session was still active. This approach looked correct at first. However, I soon realized there was a major issue.

When two users attempted to join the same session simultaneously, both would read the session document and see that the participant field was still empty. Both would pass all the checks. As a result, the first user would join successfully, but the second user would overwrite the participant field — effectively kicking out the first user. Additionally, the early version did not properly prevent users from joining already completed sessions.

This is a classic race condition caused by following a read-check-write pattern, where multiple requests could read the same data before any of them finished writing.

**The Solution**

To solve this, I changed the logic to use a single atomic database operation. Instead of multiple separate steps, I performed the check and update together using MongoDB's `findOneAndUpdate` method. This ensured that only one user could match the required conditions — active session, empty participant slot, and not the host — and update the document at a time.

If the operation returns null, it means someone else already joined or the session was no longer valid, and the second user receives a clear error message. After a successful update, I also added the user to the corresponding Stream chat channel.

This approach completely eliminated the race condition and made the joining process reliable even under concurrent usage.

**Key Learning**

This experience taught me the importance of considering concurrency early when working with shared resources. Using atomic operations significantly improved the reliability of the session management system.

# Why I Chose TanStack Query for AlgoMeet

One of the key libraries I decided to use in the frontend of **AlgoMeet** is **TanStack Query** (formerly known as **React Query**).

The main reason I chose it is because it makes **data fetching, caching, synchronization, and background updates** much simpler and more powerful compared to writing everything manually with `useState` and `useEffect`.

## The Problem with Manual Data Fetching

In a typical beginner approach, whenever I needed to fetch data—for example, the list of active interview sessions or past sessions on the dashboard—I would have to manually manage several things:

- A state for the fetched data
- A loading state to show spinners
- An error state
- A `useEffect` to trigger the fetch

That quickly becomes **15–20 lines of repetitive code for every API call**.

On top of that, I would have to write extra logic myself for things like:

- Retrying failed requests
- Refetching data when the user returns to the tab
- Keeping the data fresh without forcing a page refresh

## Why TanStack Query?

TanStack Query solves all of this elegantly.

It provides a simple `useQuery` hook that handles:

- Loading state
- Error state
- Data state

automatically.

I just pass it a function that fetches the data, and it takes care of the rest.

It also provides several powerful built-in features such as:

- Automatic background refetching
- Intelligent caching
- Stale-while-revalidate
- Window focus refetching

This means that when a user switches tabs and comes back, they automatically get the latest data without any extra work from me.

---

# How I Used TanStack Query in AlgoMeet

In **AlgoMeet**, TanStack Query was especially useful for:

- Fetching and keeping active interview sessions up to date on the dashboard
- Managing session details during live interviews
- Handling mutations (such as joining or ending a session) using `useMutation`

Overall, using TanStack Query helped me:

- Write cleaner and more maintainable code
- Reduce bugs related to data synchronization
- Improve the user experience with automatic background updates

Most importantly, it allowed me to focus on building the core interview features instead of managing low-level data fetching logic.

---

# Key Benefits That Mattered for AlgoMeet

## 🚀 Massive Reduction in Boilerplate

No more repeating loading/error states across:

- Dashboard
- Problems page
- Session pages

---

## 🔄 Automatic Background Synchronization

When a candidate joins a session or the host ends it, the active tab can refetch fresh data through query invalidation and focus-based revalidation.

If cross-tab sync is required, note that TanStack Query's experimental `broadcastQueryClient` plugin handles browser-tab/window syncing.---

## 💾 Built-in Caching & Deduplication

Multiple components requesting the same session data automatically share the cache.

This avoids unnecessary API requests and improves performance.

---

## ⚡ Optimistic Updates & Mutations

Using:

- `useMutation`
- `queryClient.invalidateQueries()`
- `queryClient.setQueryData()`

provides instant UI feedback while keeping the cache synchronized.

---

## 🛠 Excellent DevTools

The **TanStack Query Devtools** were invaluable during development.

They helped inspect:

- Cache state
- Query lifecycle
- Stale data
- Refetch behavior

which made debugging significantly easier.

---

## 🔗 Seamless Integration with Our Stack

TanStack Query works perfectly alongside:

- Axios for API calls
- Clerk Authentication
- Cookie-based sessions using `withCredentials`

It integrated smoothly into the overall frontend architecture.

---

# Final Architecture

In the final architecture, I wrapped the entire application with `QueryClientProvider`.

I also created reusable custom hooks such as:

- `useActiveSessions`
- `useSessionById`
- `useProblems`

This made data fetching throughout the application extremely clean, reusable, and maintainable.

---

# Would I Choose It Again?

**100% yes.**

For any data-heavy React application—especially one involving real-time collaboration like **AlgoMeet**—TanStack Query is one of the highest-ROI libraries you can add.

It allowed us to spend our time building the features that actually matter:

- 🎥 Video calls with Stream
- 💻 VS Code-powered collaborative editor
- 💬 Live chat

instead of fighting complex state management and manual data fetching.

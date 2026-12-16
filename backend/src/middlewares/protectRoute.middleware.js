import asyncHandler from "express-async-handler";
import { clerkClient, getAuth } from "@clerk/express";
import { User } from "../models/user.model.js";
import { upsertStreamUser } from "../lib/stream.js";

// ? Users are normally created by the Inngest "clerk/user.created" function.
// ? If that event hasn't arrived yet (or Inngest isn't running locally), create
// ? the user here from Clerk, so a new sign-up never gets "User not found".
const createUserFromClerk = async (clerkId) => {
  const clerkUser = await clerkClient.users.getUser(clerkId);

  const name =
    `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
    clerkUser.username ||
    "Anonymous";

  // ! upsert: safe if Inngest creates the same user at the same moment
  const user = await User.findOneAndUpdate(
    { clerkId },
    {
      $setOnInsert: {
        clerkId,
        name,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        profileImage: clerkUser.imageUrl,
      },
    },
    { upsert: true, new: true },
  );

  await upsertStreamUser({ id: clerkId, name, image: clerkUser.imageUrl });

  return user;
};

// ? clerkMiddleware() (in index.js) has already checked the token; an API should
// ? answer 401 itself instead of Clerk's requireAuth(), which redirects (and is deprecated)
export const protectRoute = [
  asyncHandler(async (req, res, next) => {
    const clerkId = getAuth(req).userId;

    if (!clerkId) {
      // ? clerkMiddleware puts its reason in response headers; log it so a key
      // ? mismatch or clock problem is visible instead of a bare 401
      console.warn(
        "401:",
        req.method,
        req.originalUrl,
        "| token sent:",
        Boolean(req.headers.authorization),
        "| reason:",
        res.getHeader("x-clerk-auth-reason"),
        res.getHeader("x-clerk-auth-message") || "",
      );
      return res.status(401).json({ message: "Unauthorized - Invalid Token" });
    }

    // ! find user in DB by clerkId (or create them on their first request)
    const user =
      (await User.findOne({ clerkId })) || (await createUserFromClerk(clerkId));

    if (!user) return res.status(404).json({ message: "User not found !!!" });

    // ! attach user to req
    req.user = user;

    next();
  }),
];

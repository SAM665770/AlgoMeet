import asyncHandler from "express-async-handler";
import { chatClient } from "../lib/stream.js";

export const getStreamToken = asyncHandler(async (req, res) => {
  // ! use clerkId for Stream (not MongoDB _id) => it should match the id we have in Stream dashboard
  // ? one token works for both Stream Chat and Stream Video (same app, same secret)
  const token = chatClient.createToken(req.user.clerkId);

  res.status(200).json({
    token,
    userId: req.user.clerkId,
    userName: req.user.name,
    userImage: req.user.profileImage,
  });
});

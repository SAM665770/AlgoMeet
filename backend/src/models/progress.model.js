import mongoose from "mongoose";

// ! one row per user and problem: the practice page's solved / attempted marks.
// ! Written on Submit from solo practice; interview sessions keep their own record.
const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    problemId: {
      type: String,
      required: true,
    },
    solved: {
      type: Boolean,
      default: false,
    },
    // ? the first accepted submission; later ones don't move it
    solvedAt: {
      type: Date,
      default: null,
    },
    attempts: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// ? the upsert in submitCode relies on this: one row per (user, problem)
progressSchema.index({ user: 1, problemId: 1 }, { unique: true });

export const Progress = mongoose.model("Progress", progressSchema);

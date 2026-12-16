import mongoose from "mongoose";

// ! code replay: the editor's content after each pause in typing.
// ? A separate collection, not an array inside Session: a long session can have
// ? hundreds of snapshots, and a MongoDB document is limited to 16 MB. Each
// ? snapshot stores the whole code (not a diff): simpler to replay and the code
// ? is small (a few KB), at the cost of more storage.
const codeSnapshotSchema = new mongoose.Schema({
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Session",
    required: true,
  },
  author: {
    type: String, // ? clerkId of whoever typed it
    required: true,
  },
  at: {
    type: Date,
    required: true,
  },
  code: {
    type: String,
    default: "",
    maxlength: 20000,
  },
  language: {
    type: String,
    required: true,
  },
});

// ? replay reads one session's snapshots in time order
codeSnapshotSchema.index({ session: 1, at: 1 });

export const CodeSnapshot = mongoose.model("CodeSnapshot", codeSnapshotSchema);

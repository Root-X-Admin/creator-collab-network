// server/models/CollabRequest.js
const mongoose = require("mongoose");

const collabRequestSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    message: {
      type: String,
      maxlength: 500,
    },
    context: {
      type: String, // optional, e.g. "Found via matches"
    },
  },
  { timestamps: true }
);

// Optional: index to avoid spammy duplicates (we'll also check in code)
collabRequestSchema.index({ from: 1, to: 1, status: 1 });

const CollabRequest = mongoose.model("CollabRequest", collabRequestSchema);

module.exports = CollabRequest;

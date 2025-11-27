// server/routes/collabRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const CollabRequest = require("../models/CollabRequest");
const User = require("../models/User");
const CreatorProfile = require("../models/CreatorProfile");
const Conversation = require("../models/Conversation"); // ✅ new

const router = express.Router();

// POST /api/collabs/request
router.post("/request", protect, async (req, res) => {
  try {
    const { toUserId, message } = req.body;

    if (!toUserId) {
      return res.status(400).json({ message: "Target user is required" });
    }

    if (toUserId === String(req.user._id)) {
      return res
        .status(400)
        .json({ message: "You cannot send a request to yourself" });
    }

    const targetUser = await User.findById(toUserId);
    if (!targetUser) {
      return res.status(404).json({ message: "Target user not found" });
    }

    // Ensure target has a profile
    const targetProfile = await CreatorProfile.findOne({ user: toUserId });
    if (!targetProfile) {
      return res
        .status(400)
        .json({ message: "This creator has no profile yet" });
    }

    // Check for existing pending request from me to them
    const existing = await CollabRequest.findOne({
      from: req.user._id,
      to: toUserId,
      status: "pending",
    });

    if (existing) {
      return res
        .status(400)
        .json({ message: "You already have a pending request to this creator" });
    }

    const collab = await CollabRequest.create({
      from: req.user._id,
      to: toUserId,
      message: message || "",
      context: "Sent from profile view",
    });

    const populated = await collab.populate([
      { path: "from", select: "name email" },
      { path: "to", select: "name email" },
    ]);

    res.status(201).json({
      message: "Collaboration request sent",
      request: populated,
    });
  } catch (err) {
    console.error("Collab request error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/collabs/incoming - requests sent *to* me
router.get("/incoming", protect, async (req, res) => {
  try {
    const requests = await CollabRequest.find({ to: req.user._id })
      .sort({ createdAt: -1 })
      .populate("from", "name email")
      .populate("to", "name email");

    res.json({ requests });
  } catch (err) {
    console.error("Incoming collabs error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/collabs/outgoing - requests I sent
router.get("/outgoing", protect, async (req, res) => {
  try {
    const requests = await CollabRequest.find({ from: req.user._id })
      .sort({ createdAt: -1 })
      .populate("from", "name email")
      .populate("to", "name email");

    res.json({ requests });
  } catch (err) {
    console.error("Outgoing collabs error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/collabs/:id/respond  { action: "accept" | "reject" }
router.post("/:id/respond", protect, async (req, res) => {
  try {
    const { action } = req.body;
    const { id } = req.params;

    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const collab = await CollabRequest.findById(id).populate(
      "from to",
      "name email"
    );
    if (!collab) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (String(collab.to._id) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not allowed to respond to this request" });
    }

    if (collab.status !== "pending") {
      return res
        .status(400)
        .json({ message: "This request is already resolved" });
    }

    collab.status = action === "accept" ? "accepted" : "rejected";
    await collab.save();

    let conversation = null;

    if (action === "accept") {
      // Create or reuse a conversation for this collab
      conversation = await Conversation.findOne({
        collabRequest: collab._id,
      });

      if (!conversation) {
        conversation = await Conversation.create({
          collabRequest: collab._id,
          participants: [collab.from._id, collab.to._id],
        });
      }
    }

    res.json({
      message:
        action === "accept"
          ? "Collaboration request accepted"
          : "Collaboration request rejected",
      request: collab,
      conversationId: conversation ? conversation._id : null,
    });
  } catch (err) {
    console.error("Respond collab error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

// server/routes/messageRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const CollabRequest = require("../models/CollabRequest");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const router = express.Router();

/**
 * Helper: ensure user is part of an accepted collab, get conversation
 */
const getOrCreateConversationForCollab = async (collabId, userId) => {
  const collab = await CollabRequest.findById(collabId)
    .populate("from", "name email")
    .populate("to", "name email");

  if (!collab) {
    const error = new Error("Collaboration request not found");
    error.statusCode = 404;
    throw error;
  }

  if (collab.status !== "accepted") {
    const error = new Error("Messaging is only available for accepted collaborations");
    error.statusCode = 403;
    throw error;
  }

  const isParticipant =
    String(collab.from._id) === String(userId) ||
    String(collab.to._id) === String(userId);

  if (!isParticipant) {
    const error = new Error("You are not a participant in this collaboration");
    error.statusCode = 403;
    throw error;
  }

  let conversation = await Conversation.findOne({
    collabRequest: collab._id,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      collabRequest: collab._id,
      participants: [collab.from._id, collab.to._id],
    });
  }

  return { collab, conversation };
};

// GET /api/messages/collab/:collabId
router.get("/collab/:collabId", protect, async (req, res) => {
  try {
    const { collabId } = req.params;

    const { collab, conversation } = await getOrCreateConversationForCollab(
      collabId,
      req.user._id
    );

    const messages = await Message.find({ conversation: conversation._id })
      .sort({ createdAt: 1 })
      .populate("sender", "name email");

    res.json({
      collab,
      conversation,
      messages,
    });
  } catch (err) {
    console.error("Get messages error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

// POST /api/messages/collab/:collabId
router.post("/collab/:collabId", protect, async (req, res) => {
  try {
    const { collabId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Message content is required" });
    }

    const { conversation } = await getOrCreateConversationForCollab(
      collabId,
      req.user._id
    );

    const msg = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      content: content.trim(),
    });

    const populated = await msg.populate("sender", "name email");

    res.status(201).json({ message: populated });
  } catch (err) {
    console.error("Send message error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

module.exports = router;

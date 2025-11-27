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
    const error = new Error(
      "Messaging is only available for accepted collaborations"
    );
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

    // mark messages from the other user as read by me
    await Message.updateMany(
      {
        conversation: conversation._id,
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      },
      { $addToSet: { readBy: req.user._id } }
    );

    const messages = await Message.find({ conversation: conversation._id })
      .sort({ createdAt: 1 })
      .populate("sender", "name email")
      .populate("readBy", "name _id");

    await conversation.populate("typingBy", "name _id");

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

    const populated = await msg
      .populate("sender", "name email")
      .then((m) => m.populate("readBy", "name _id"));

    res.status(201).json({ message: populated });
  } catch (err) {
    console.error("Send message error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

// POST /api/messages/collab/:collabId/typing  { isTyping: boolean }
router.post("/collab/:collabId/typing", protect, async (req, res) => {
  try {
    const { collabId } = req.params;
    const { isTyping } = req.body;

    const { conversation } = await getOrCreateConversationForCollab(
      collabId,
      req.user._id
    );

    if (isTyping) {
      await Conversation.updateOne(
        { _id: conversation._id },
        { $addToSet: { typingBy: req.user._id } }
      );
    } else {
      await Conversation.updateOne(
        { _id: conversation._id },
        { $pull: { typingBy: req.user._id } }
      );
    }

    const updated = await Conversation.findById(conversation._id).populate(
      "typingBy",
      "name _id"
    );

    res.json({ typingBy: updated.typingBy });
  } catch (err) {
    console.error("Typing status error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

// ✅ GET /api/messages/unread-summary
// returns: { totalUnread, unreadFromUsers, conversations: [ { conversationId, collabId, otherUser, unreadCount } ] }
router.get("/unread-summary", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // all conversations this user is part of
    const conversations = await Conversation.find({
      participants: userId,
    }).populate({
      path: "collabRequest",
      populate: [
        { path: "from", select: "name email" },
        { path: "to", select: "name email" },
      ],
    });

    const summariesRaw = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        });

        if (!unreadCount) return null;

        const c = conv.collabRequest;
        if (!c) return null;

        const otherUser =
          String(c.from._id) === String(userId) ? c.to : c.from;

        return {
          conversationId: conv._id,
          collabId: c._id,
          otherUser: {
            _id: otherUser._id,
            name: otherUser.name,
            email: otherUser.email,
          },
          unreadCount,
        };
      })
    );

    const summaries = summariesRaw.filter(Boolean);
    const totalUnread = summaries.reduce(
      (sum, s) => sum + (s?.unreadCount || 0),
      0
    );
    const unreadFromUsers = summaries.length;

    res.json({
      totalUnread,
      unreadFromUsers,
      conversations: summaries,
    });
  } catch (err) {
    console.error("Unread summary error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

module.exports = router;

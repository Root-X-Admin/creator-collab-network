// server/routes/messageRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const CollabRequest = require("../models/CollabRequest");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

const router = express.Router();

/**
 * Helper: ensure user is part of an accepted collab, get (or reuse) conversation.
 * We enforce: ONE conversation per pair of users, even if multiple collabs.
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

  const participantsIds = [collab.from._id, collab.to._id];

  // 🔁 Reuse any existing conversation between these two users
  let conversation = await Conversation.findOne({
    participants: { $all: participantsIds },
  }).sort({ updatedAt: -1 });

  // If none exists, create one
  if (!conversation) {
    conversation = await Conversation.create({
      collabRequest: collab._id,
      participants: participantsIds,
    });
  } else if (
    !conversation.collabRequest ||
    String(conversation.collabRequest) !== String(collab._id)
  ) {
    // Point conversation to latest collab (optional but handy)
    conversation.collabRequest = collab._id;
    await conversation.save();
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

// GET /api/messages/unread-summary
router.get("/unread-summary", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId,
    }).populate({
      path: "collabRequest",
      populate: [
        { path: "from", select: "name email" },
        { path: "to", select: "name email" },
      ],
    });

    const raw = await Promise.all(
      conversations.map(async (conv) => {
        const c = conv.collabRequest;
        if (!c) return null;

        const otherUser =
          String(c.from._id) === String(userId) ? c.to : c.from;

        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        });

        if (!unreadCount) return null;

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

    // ✅ group by user so multiple conversations with same person count as one
    const byUser = new Map();
    for (const item of raw.filter(Boolean)) {
      const key = String(item.otherUser._id);
      const existing = byUser.get(key);
      if (!existing) {
        byUser.set(key, { ...item });
      } else {
        existing.unreadCount += item.unreadCount || 0;
      }
    }

    const summaries = Array.from(byUser.values());
    const totalUnread = summaries.reduce(
      (sum, s) => sum + (s.unreadCount || 0),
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

// GET /api/messages/conversations - LinkedIn-style inbox list
router.get("/conversations", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const conversations = await Conversation.find({
      participants: userId,
    }).populate({
      path: "collabRequest",
      populate: [
        { path: "from", select: "name email" },
        { path: "to", select: "name email" },
      ],
    });

    const raw = await Promise.all(
      conversations.map(async (conv) => {
        const collab = conv.collabRequest;
        if (!collab) return null;

        const otherUser =
          String(collab.from._id) === String(userId)
            ? collab.to
            : collab.from;

        const lastMessage = await Message.findOne({
          conversation: conv._id,
        })
          .sort({ createdAt: -1 })
          .populate("sender", "name email")
          .populate("readBy", "name _id");

        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        });

        const lastCreatedAt =
          lastMessage?.createdAt || conv.updatedAt || conv.createdAt;

        return {
          conversationId: conv._id,
          collabId: collab._id,
          otherUser: {
            _id: otherUser._id,
            name: otherUser.name,
            email: otherUser.email,
          },
          lastMessage: lastMessage
            ? {
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                fromMe: String(lastMessage.sender._id) === String(userId),
              }
            : null,
          unreadCount,
          lastCreatedAt,
        };
      })
    );

    // ✅ group by otherUser so there is only ONE conversation row per creator
    const byUser = new Map();
    for (const item of raw.filter(Boolean)) {
      const key = String(item.otherUser._id);
      const existing = byUser.get(key);
      if (!existing) {
        byUser.set(key, { ...item });
      } else {
        // merge unread counts
        existing.unreadCount += item.unreadCount || 0;

        // keep the most recent activity
        if (
          !existing.lastCreatedAt ||
          new Date(item.lastCreatedAt) > new Date(existing.lastCreatedAt)
        ) {
          existing.lastMessage = item.lastMessage;
          existing.lastCreatedAt = item.lastCreatedAt;
          existing.collabId = item.collabId;
          existing.conversationId = item.conversationId;
        }
      }
    }

    const convs = Array.from(byUser.values());

    // sort by last activity desc
    convs.sort((a, b) => {
      if (!a.lastCreatedAt && !b.lastCreatedAt) return 0;
      if (!a.lastCreatedAt) return 1;
      if (!b.lastCreatedAt) return -1;
      return new Date(b.lastCreatedAt) - new Date(a.lastCreatedAt);
    });

    res.json({ conversations: convs });
  } catch (err) {
    console.error("Conversations list error:", err.message);
    res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Server error" });
  }
});

module.exports = router;

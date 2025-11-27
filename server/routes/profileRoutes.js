// server/routes/profileRoutes.js
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const CreatorProfile = require("../models/CreatorProfile");
const User = require("../models/User"); // ✅ import User

const router = express.Router();

// GET /api/profile/me - get my profile
router.get("/me", protect, async (req, res) => {
  try {
    const profile = await CreatorProfile.findOne({ user: req.user._id });
    res.json({ profile });
  } catch (err) {
    console.error("Get profile error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ NEW: GET /api/profile/user/:userId - view another creator's profile
router.get("/user/:userId", protect, async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).select("name email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const profile = await CreatorProfile.findOne({ user: userId });
    if (!profile) {
      return res
        .status(404)
        .json({ message: "Profile not found for this user" });
    }

    res.json({ user, profile });
  } catch (err) {
    console.error("Get user profile error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/profile - create or update my profile
router.post("/", protect, async (req, res) => {
  try {
    const data = req.body;

    let profile = await CreatorProfile.findOne({ user: req.user._id });

    if (profile) {
      // update
      profile.set(data);
      await profile.save();
    } else {
      // create
      profile = await CreatorProfile.create({
        ...data,
        user: req.user._id,
      });
    }

    res.json({ message: "Profile saved", profile });
  } catch (err) {
    console.error("Save profile error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/profile/matches - very basic matching logic
router.get("/matches", protect, async (req, res) => {
  try {
    const myProfile = await CreatorProfile.findOne({ user: req.user._id });
    if (!myProfile) {
      return res
        .status(400)
        .json({ message: "Create your profile to get matches" });
    }

    const query = {
      user: { $ne: req.user._id }, // not myself
    };

    // If niche set, try to match users having at least one overlapping niche
    if (myProfile.niche && myProfile.niche.length > 0) {
      query.niche = { $in: myProfile.niche };
    }

    // If languages set, filter by those
    if (myProfile.languages && myProfile.languages.length > 0) {
      query.languages = { $in: myProfile.languages };
    }

    // If country set, prefer same country
    if (myProfile.country) {
      query.country = myProfile.country;
    }

    const matches = await CreatorProfile.find(query)
      .populate("user", "name email")
      .limit(20);

    res.json({ matches });
  } catch (err) {
    console.error("Matches error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

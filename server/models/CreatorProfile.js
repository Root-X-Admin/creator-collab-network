// server/models/CreatorProfile.js
const mongoose = require("mongoose");

const creatorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
    niche: {
      type: [String], // e.g. ["fitness", "nutrition"]
      default: [],
    },
    contentTypes: {
      type: [String], // e.g. ["short-form", "long-form", "live"]
      default: [],
    },
    platforms: {
      type: [String], // e.g. ["YouTube", "Instagram", "TikTok"]
      default: [],
    },
    followerRange: {
      type: String, // e.g. "0-10k", "10k-50k", "50k-100k", "100k+"
      default: "0-10k",
    },
    avgViewsRange: {
      type: String, // e.g. "0-1k", "1k-10k", etc.
      default: "0-1k",
    },
    languages: {
      type: [String], // e.g. ["English", "Hindi"]
      default: [],
    },
    country: {
      type: String,
      default: "",
    },
    city: {
      type: String,
      default: "",
    },
    socialLinks: {
      youtube: String,
      instagram: String,
      tiktok: String,
      twitter: String,
      other: String,
    },
    
    // ✅ new fields
    avatarUrl: String, // profile picture
    bannerUrl: String, // cover / banner image
  },
  { timestamps: true }
);

const CreatorProfile = mongoose.model("CreatorProfile", creatorProfileSchema);

module.exports = CreatorProfile;

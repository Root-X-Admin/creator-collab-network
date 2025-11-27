// client/src/components/ProfileForm.js
import { useEffect, useState } from "react";
import api from "../api/axios";

const arrToString = (arr) => (Array.isArray(arr) ? arr.join(", ") : "");

const stringToArr = (str) =>
  str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function ProfileForm({ profile, onSave, saving }) {
  const [form, setForm] = useState({
    bio: "",
    niche: "",
    contentTypes: "",
    platforms: "",
    followerRange: "0-10k",
    avgViewsRange: "0-1k",
    languages: "",
    country: "",
    city: "",
    youtube: "",
    instagram: "",
    tiktok: "",
    twitter: "",
    other: "",
    avatarUrl: "",
    bannerUrl: "",
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [uploadError, setUploadError] = useState("");

  // when profile data comes from API, fill the form
  useEffect(() => {
    if (!profile) return;

    setForm({
      bio: profile.bio || "",
      niche: arrToString(profile.niche),
      contentTypes: arrToString(profile.contentTypes),
      platforms: arrToString(profile.platforms),
      followerRange: profile.followerRange || "0-10k",
      avgViewsRange: profile.avgViewsRange || "0-1k",
      languages: arrToString(profile.languages),
      country: profile.country || "",
      city: profile.city || "",
      youtube: profile.socialLinks?.youtube || "",
      instagram: profile.socialLinks?.instagram || "",
      tiktok: profile.socialLinks?.tiktok || "",
      twitter: profile.socialLinks?.twitter || "",
      other: profile.socialLinks?.other || "",
      avatarUrl: profile.avatarUrl || "",
      bannerUrl: profile.bannerUrl || "",
    });
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    setAvatarFile(file || null);
  };

  const handleBannerChange = (e) => {
    const file = e.target.files?.[0];
    setBannerFile(file || null);
  };

  const uploadImage = async (file, type) => {
    if (!file) return null;
    const formData = new FormData();
    formData.append("image", file);
    const endpoint = type === "avatar" ? "/api/upload/avatar" : "/api/upload/banner";
    const res = await api.post(endpoint, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadError("");

    try {
      let avatarUrl = form.avatarUrl;
      let bannerUrl = form.bannerUrl;

      // If new files selected, upload them
      if (avatarFile) {
        const url = await uploadImage(avatarFile, "avatar");
        avatarUrl = url;
      }
      if (bannerFile) {
        const url = await uploadImage(bannerFile, "banner");
        bannerUrl = url;
      }

      const payload = {
        bio: form.bio,
        niche: stringToArr(form.niche),
        contentTypes: stringToArr(form.contentTypes),
        platforms: stringToArr(form.platforms),
        followerRange: form.followerRange,
        avgViewsRange: form.avgViewsRange,
        languages: stringToArr(form.languages),
        country: form.country,
        city: form.city,
        socialLinks: {
          youtube: form.youtube || undefined,
          instagram: form.instagram || undefined,
          tiktok: form.tiktok || undefined,
          twitter: form.twitter || undefined,
          other: form.other || undefined,
        },
        avatarUrl,
        bannerUrl,
      };

      await onSave(payload);
    } catch (err) {
      console.error("Profile save / upload error", err);
      setUploadError("Could not upload images or save your profile.");
    }
  };

  const avatarPreview = avatarFile
    ? URL.createObjectURL(avatarFile)
    : form.avatarUrl || "";
  const bannerPreview = bannerFile
    ? URL.createObjectURL(bannerFile)
    : form.bannerUrl || "";

  return (
    <form onSubmit={handleSubmit}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div
            className="app-chip app-chip-muted mb-1"
            style={{ fontSize: "0.78rem" }}
          >
            Profile basics
          </div>
          <h5 className="mb-1">Your creator profile</h5>
          <p className="text-helper mb-0">
            This is how other creators will see you in search and match results.
          </p>
        </div>
      </div>

      {/* Avatar + banner */}
      <div className="mb-3">
        <label className="form-label">Profile visuals</label>
        <div className="text-helper mb-2">
          Add a profile picture and a banner so other creators can instantly
          recognize you. Square for avatar, wide for banner.
        </div>

        <div className="mb-2">
          <small className="text-helper d-block mb-1">Profile picture</small>
          <div className="d-flex align-items-center gap-3">
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: "999px",
                backgroundColor: "#e5e7eb",
                backgroundImage: avatarPreview
                  ? `url(${avatarPreview})`
                  : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                flexShrink: 0,
              }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="form-control"
              style={{ maxWidth: "60%" }}
            />
          </div>
        </div>

        <div className="mb-2">
          <small className="text-helper d-block mb-1">Banner image</small>
          {bannerPreview && (
            <div
              className="mb-2"
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: "1px dashed #e5e7eb",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: 120,
                  backgroundImage: `url(${bannerPreview})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleBannerChange}
            className="form-control"
          />
        </div>

        {uploadError && (
          <div className="alert alert-danger py-2 mt-2">{uploadError}</div>
        )}
      </div>

      {/* Bio */}
      <div className="mb-3">
        <label className="form-label d-flex justify-content-between">
          <span>Short bio</span>
          <span className="text-helper">{form.bio.length}/220</span>
        </label>
        <textarea
          className="form-control"
          name="bio"
          rows={3}
          maxLength={220}
          value={form.bio}
          onChange={handleChange}
          placeholder="I create educational YouTube videos about JavaScript, cybersecurity and real-world projects..."
        />
        <div className="text-helper mt-1">
          Keep it focused on what you create and who you create for.
        </div>
      </div>

      {/* Niche */}
      <div className="mb-3">
        <label className="form-label">
          Niche(s){" "}
          <small className="text-helper ms-1">(comma separated)</small>
        </label>
        <input
          type="text"
          className="form-control"
          name="niche"
          value={form.niche}
          onChange={handleChange}
          placeholder="fitness, nutrition, productivity, gaming, web dev, cybersecurity"
        />
        <div className="text-helper mt-1">
          2–4 clear niches work best. Think about what another creator would
          search for.
        </div>
      </div>

      {/* Content types */}
      <div className="mb-3">
        <label className="form-label">
          Content types{" "}
          <small className="text-helper ms-1">(comma separated)</small>
        </label>
        <input
          type="text"
          className="form-control"
          name="contentTypes"
          value={form.contentTypes}
          onChange={handleChange}
          placeholder="short-form, long-form, livestreams, podcasts"
        />
        <div className="text-helper mt-1">
          Example: “short-form, long-form, livestreams”.
        </div>
      </div>

      {/* Platforms */}
      <div className="mb-3">
        <label className="form-label">
          Platforms{" "}
          <small className="text-helper ms-1">(comma separated)</small>
        </label>
        <input
          type="text"
          className="form-control"
          name="platforms"
          value={form.platforms}
          onChange={handleChange}
          placeholder="YouTube, Instagram, TikTok, LinkedIn"
        />
        <div className="text-helper mt-1">
          List only the platforms where you are active or want to collaborate.
        </div>
      </div>

      <hr className="my-3" />

      {/* Audience & reach */}
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label d-block">Follower range</label>
          <select
            className="form-select"
            name="followerRange"
            value={form.followerRange}
            onChange={handleChange}
          >
            <option value="0-10k">0–10k (emerging)</option>
            <option value="10k-50k">10k–50k</option>
            <option value="50k-100k">50k–100k</option>
            <option value="100k-500k">100k–500k</option>
            <option value="500k+">500k+</option>
          </select>
          <div className="text-helper mt-1">
            Being honest here gives you better, fairer matches.
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <label className="form-label d-block">Average views range</label>
          <select
            className="form-select"
            name="avgViewsRange"
            value={form.avgViewsRange}
            onChange={handleChange}
          >
            <option value="0-1k">0–1k</option>
            <option value="1k-10k">1k–10k</option>
            <option value="10k-50k">10k–50k</option>
            <option value="50k-200k">50k–200k</option>
            <option value="200k+">200k+</option>
          </select>
          <div className="text-helper mt-1">
            Rough average on your main platform is enough.
          </div>
        </div>
      </div>

      <hr className="my-3" />

      {/* Language & location */}
      <div className="mb-3">
        <label className="form-label">
          Languages you create in{" "}
          <small className="text-helper ms-1">(comma separated)</small>
        </label>
        <input
          type="text"
          className="form-control"
          name="languages"
          value={form.languages}
          onChange={handleChange}
          placeholder="English, Hindi, Marathi"
        />
        <div className="text-helper mt-1">
          We use this to match you with creators whose audience can understand
          you.
        </div>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">Country</label>
          <input
            type="text"
            className="form-control"
            name="country"
            value={form.country}
            onChange={handleChange}
            placeholder="India"
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="form-label">City</label>
          <input
            type="text"
            className="form-control"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="Pune"
          />
        </div>
      </div>

      <hr className="my-3" />

      {/* Social links */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h6 className="mb-0">Social presence</h6>
        <span className="text-helper">
          Add at least one link to build trust.
        </span>
      </div>

      <div className="mb-2">
        <label className="form-label">YouTube</label>
        <input
          type="url"
          className="form-control"
          name="youtube"
          value={form.youtube}
          onChange={handleChange}
          placeholder="https://youtube.com/@yourchannel"
        />
      </div>
      <div className="mb-2">
        <label className="form-label">Instagram</label>
        <input
          type="url"
          className="form-control"
          name="instagram"
          value={form.instagram}
          onChange={handleChange}
          placeholder="https://instagram.com/yourhandle"
        />
      </div>
      <div className="mb-2">
        <label className="form-label">TikTok</label>
        <input
          type="url"
          className="form-control"
          name="tiktok"
          value={form.tiktok}
          onChange={handleChange}
          placeholder="https://tiktok.com/@yourhandle"
        />
      </div>
      <div className="mb-2">
        <label className="form-label">Twitter / X</label>
        <input
          type="url"
          className="form-control"
          name="twitter"
          value={form.twitter}
          onChange={handleChange}
          placeholder="https://twitter.com/yourhandle"
        />
      </div>
      <div className="mb-3">
        <label className="form-label">Other link</label>
        <input
          type="url"
          className="form-control"
          name="other"
          value={form.other}
          onChange={handleChange}
          placeholder="Portfolio, Linktree, personal site, etc."
        />
      </div>

      <button
        className="btn btn-primary w-100"
        type="submit"
        disabled={saving}
      >
        {saving ? "Saving…" : "Save profile"}
      </button>
      <div className="text-helper mt-2 text-center">
        You can update this anytime as your content and audience evolve.
      </div>
    </form>
  );
}

export default ProfileForm;

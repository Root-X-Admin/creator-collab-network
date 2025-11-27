// client/src/pages/ProfilePage.js
import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function ProfilePage() {
  const { user } = useContext(AuthContext);
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profileOwner, setProfileOwner] = useState(null); // user info
  const [profile, setProfile] = useState(null);           // CreatorProfile
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [sendSuccess, setSendSuccess] = useState("");

  const isMe = user && user.id === userId;

  const API_BASE =
    (api.defaults.baseURL && api.defaults.baseURL.replace(/\/$/, "")) || "";

  const resolveUrl = (url) => {
    if (!url) return "";
    // if already absolute, just use it
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    // else treat as relative to API base
    return `${API_BASE}${url}`;
  };


  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      setSendError("");
      setSendSuccess("");
      try {
        const res = await api.get(`/api/profile/user/${userId}`);
        setProfileOwner(res.data.user);
        setProfile(res.data.profile);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load this profile."
        );
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  const handleRequestCollab = async () => {
    if (!profileOwner) return;
    setSending(true);
    setSendError("");
    setSendSuccess("");
    try {
      await api.post("/api/collabs/request", {
        toUserId: profileOwner._id,
        message: "",
      });
      setSendSuccess("Collaboration request sent!");
    } catch (err) {
      setSendError(
        err.response?.data?.message ||
          "Could not send collaboration request."
      );
    } finally {
      setSending(false);
    }
  };

  const displayName = profileOwner?.name || "Creator";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container py-4">
      {loading ? (
        <p className="text-helper">Loading profile…</p>
      ) : error ? (
        <div className="app-card p-4">
          <p className="mb-2">{error}</p>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate(-1)}
          >
            Go back
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {/* Left: main profile card */}
          <div className="col-lg-8">
            <div className="app-card mb-3 p-0">
              {/* Banner */}
              <div
                style={{
                  width: "100%",
                  height: 160,
                  borderTopLeftRadius: "1rem",
                  borderTopRightRadius: "1rem",
                  backgroundColor: "#e5e7eb",
                  backgroundImage: profile?.bannerUrl
                    ? `url(${resolveUrl(profile.bannerUrl)})`
                    : "none",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />

              <div className="p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="d-flex align-items-start gap-3">
                    {/* Avatar */}
                    <div
                      style={{
                        marginTop: -48,
                        width: 96,
                        height: 96,
                        borderRadius: "999px",
                        border: "3px solid #ffffff",
                        backgroundColor: "#e5e7eb",
                        backgroundImage: profile?.avatarUrl
                          ? `url(${resolveUrl(profile.avatarUrl)})`
                          : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 600,
                        fontSize: "1.3rem",
                        color: "#111827",
                      }}
                    >
                      {!profile?.avatarUrl && initials}
                    </div>

                    <div>
                      <h3 className="mb-1">{displayName}</h3>
                      <p className="text-helper mb-1">
                        {profile?.niche?.length
                          ? profile.niche.join(" • ")
                          : "No niche specified yet"}
                      </p>
                      <p className="text-helper mb-0">
                        {profile?.city && profile?.country
                          ? `${profile.city}, ${profile.country}`
                          : profile?.country || ""}
                      </p>
                      {isMe && (
                        <span className="app-chip app-chip-muted mt-2 d-inline-block">
                          This is your public creator profile
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-end">
                    {profile && (
                      <>
                        <div className="mb-1">
                          <small className="text-helper d-block">
                            Follower range
                          </small>
                          <span className="app-chip">
                            {profile.followerRange}
                          </span>
                        </div>
                        <div>
                          <small className="text-helper d-block">
                            Avg views
                          </small>
                          <span className="app-chip app-chip-muted">
                            {profile.avgViewsRange}
                          </span>
                        </div>
                      </>
                    )}

                    {isMe ? (
                      <button
                        className="btn btn-outline-primary btn-sm mt-3"
                        onClick={() => navigate("/dashboard")}
                      >
                        Edit profile
                      </button>
                    ) : (
                      <button
                        className="btn btn-primary btn-sm mt-3"
                        onClick={handleRequestCollab}
                        disabled={sending}
                      >
                        {sending ? "Sending..." : "Request collaboration"}
                      </button>
                    )}
                  </div>
                </div>

                {sendError && (
                  <div className="alert alert-danger py-2">{sendError}</div>
                )}
                {sendSuccess && (
                  <div className="alert alert-success py-2">
                    {sendSuccess}
                  </div>
                )}

                <hr />

                <h6 className="mb-2">About</h6>
                <p className="text-helper">
                  {profile?.bio || "This creator hasn’t written a bio yet."}
                </p>

                <div className="row mt-3">
                  <div className="col-md-4 mb-3">
                    <small className="text-helper d-block mb-1">
                      Content types
                    </small>
                    <p className="mb-0 text-helper">
                      {profile?.contentTypes?.length
                        ? profile.contentTypes.join(", ")
                        : "Not specified"}
                    </p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <small className="text-helper d-block mb-1">
                      Platforms
                    </small>
                    <p className="mb-0 text-helper">
                      {profile?.platforms?.length
                        ? profile.platforms.join(", ")
                        : "Not specified"}
                    </p>
                  </div>
                  <div className="col-md-4 mb-3">
                    <small className="text-helper d-block mb-1">
                      Languages
                    </small>
                    <p className="mb-0 text-helper">
                      {profile?.languages?.length
                        ? profile.languages.join(", ")
                        : "Not specified"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social links */}
            <div className="app-card p-4">
              <h6 className="mb-2">Social links</h6>
              <p className="text-helper">
                Connect with {displayName.split(" ")[0]} on these platforms.
              </p>

              <div className="d-flex flex-wrap gap-2">
                {profile?.socialLinks?.youtube && (
                  <a
                    href={profile.socialLinks.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-danger"
                  >
                    YouTube
                  </a>
                )}
                {profile?.socialLinks?.instagram && (
                  <a
                    href={profile.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-primary"
                  >
                    Instagram
                  </a>
                )}
                {profile?.socialLinks?.tiktok && (
                  <a
                    href={profile.socialLinks.tiktok}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-dark"
                  >
                    TikTok
                  </a>
                )}
                {profile?.socialLinks?.twitter && (
                  <a
                    href={profile.socialLinks.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-info"
                  >
                    Twitter
                  </a>
                )}
                {profile?.socialLinks?.other && (
                  <a
                    href={profile.socialLinks.other}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-sm btn-outline-secondary"
                  >
                    Link
                  </a>
                )}
                {!profile?.socialLinks ||
                  (!Object.values(profile.socialLinks).some(Boolean) && (
                    <span className="text-helper">
                      No social links added yet.
                    </span>
                  ))}
              </div>
            </div>
          </div>

          {/* Right: tips */}
          <div className="col-lg-4">
            <div className="app-card p-3 mb-3">
              <h6 className="mb-2">Next steps</h6>
              <ul className="text-helper mb-0">
                <li>
                  {isMe ? (
                    <>Keep your visuals, niches and platforms updated.</>
                  ) : (
                    <>
                      After they accept your request, you&apos;ll be able to
                      message each other.
                    </>
                  )}
                </li>
                <li>
                  Use clear collab ideas when you talk (series, one-off, etc.).
                </li>
                <li>
                  Respect time zones, posting schedules and audience fit.
                </li>
              </ul>
            </div>

            <div className="app-card p-3">
              <h6 className="mb-2">Back to discovery</h6>
              <p className="text-helper mb-2">
                Go back to your dashboard to adjust your profile or see more
                suggestions.
              </p>
              <Link to="/dashboard" className="btn btn-outline-secondary btn-sm">
                Open dashboard
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;

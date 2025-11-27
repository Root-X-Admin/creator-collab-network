// client/src/pages/Dashboard.js
import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";
import ProfileForm from "../components/ProfileForm";
import MatchesList from "../components/MatchesList";
import { useNavigate } from "react-router-dom"; // ✅ new


function Dashboard() {
  const { user} = useContext(AuthContext);
  const navigate = useNavigate(); // ✅
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [matches, setMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [matchesError, setMatchesError] = useState("");

  const loadProfile = async () => {
    setProfileLoading(true);
    setProfileError("");
    try {
      const res = await api.get("/api/profile/me");
      setProfile(res.data.profile || null);
    } catch (err) {
      setProfile(null);
      setProfileError(
        err.response?.data?.message || "Could not load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const loadMatches = async () => {
    setMatchesLoading(true);
    setMatchesError("");
    try {
      const res = await api.get("/api/profile/matches");
      setMatches(res.data.matches || []);
    } catch (err) {
      setMatches([]);
      setMatchesError(
        err.response?.data?.message || "Could not load matches."
      );
    } finally {
      setMatchesLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (payload) => {
    setProfileSaving(true);
    setProfileError("");
    try {
      const res = await api.post("/api/profile", payload);
      setProfile(res.data.profile);
      loadMatches();
      // ✅ After saving, go to my public profile
      if (user?.id) {
        navigate(`/profile/${user.id}`);
      }
    } catch (err) {
      setProfileError(
        err.response?.data?.message || "Could not save your profile."
      );
    } finally {
      setProfileSaving(false);
    }
  };


  // Simple profile completion score for UX
  const profileCompletion = useMemo(() => {
    if (!profile) return 0;
    const keyFields = [
      "bio",
      "niche",
      "contentTypes",
      "platforms",
      "languages",
      "country",
    ];

    let filled = 0;
    keyFields.forEach((field) => {
      const val = profile[field];
      if (Array.isArray(val) && val.length > 0) filled += 1;
      else if (typeof val === "string" && val.trim().length > 0) filled += 1;
    });

    const hasSocial =
      profile.socialLinks &&
      Object.values(profile.socialLinks).some(
        (v) => typeof v === "string" && v.trim().length > 0
      );

    if (hasSocial) filled += 1;

    const total = keyFields.length + 1;
    return Math.round((filled / total) * 100);
  }, [profile]);

  const completionText = profile
    ? profileCompletion >= 80
      ? "Nice! Your profile is collaboration-ready."
      : "Profile in progress – fill a few more details for better matches."
    : "No profile yet – set up your basics to unlock collab suggestions.";

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-4 dashboard-header">
        <div>
          <div className="profile-pill mb-2">
            <span
              style={{
                display: "inline-block",
                width: 8,
                height: 8,
                borderRadius: "999px",
                backgroundColor: profile ? "#22c55e" : "#f97316",
              }}
            />
            <span className="ms-1">
              {completionText}
              {profile && (
                <> · <strong>{profileCompletion}% complete</strong></>
              )}
            </span>
          </div>
          <h2 className="dashboard-title mb-1">Creator workspace</h2>
          {user && (
            <p className="text-helper mb-0">
              Signed in as {user.name} · {user.email}
            </p>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="row g-4">
        {/* Left column: Profile & insights */}
        <div className="col-lg-5">
          <div className="app-card mb-3">
            <div className="card-body">
              {profileLoading ? (
                <p className="text-helper mb-0">Loading your profile...</p>
              ) : (
                <>
                  {profileError && (
                    <div className="alert alert-danger py-2 mb-3">
                      {profileError}
                    </div>
                  )}
                  <ProfileForm
                    profile={profile}
                    onSave={handleSaveProfile}
                    saving={profileSaving}
                  />
                </>
              )}
            </div>
          </div>

          <div className="app-card">
            <div className="card-body">
              <h6 className="mb-1">Coming soon</h6>
              <p className="text-helper mb-2">
                This space will show you quick insights about your collaboration
                activity:
              </p>
              <ul className="text-helper mb-0">
                <li>Profile views from other creators</li>
                <li>Accepted vs pending collaboration requests</li>
                <li>Which niches are most in demand around you</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right column: Matches */}
        <div className="col-lg-7">
          <div className="app-card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="mb-0">Suggested collaborators</h5>
                  <p className="text-helper mb-0">
                    Based on your niche, languages, and location. Updating your
                    profile will refine this list.
                  </p>
                </div>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={loadMatches}
                >
                  Refresh
                </button>
              </div>

              {matchesError && (
                <div className="alert alert-danger py-2 mb-3">
                  {matchesError}
                </div>
              )}

              <MatchesList matches={matches} loading={matchesLoading} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

// client/src/components/MatchesList.js
import { Link } from "react-router-dom";

function BadgeList({ items, label }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="mb-1">
      {label && (
        <small className="text-helper d-block mb-1">{label}</small>
      )}
      <div className="d-flex flex-wrap gap-1">
        {items.map((item) => (
          <span
            key={item}
            className="app-chip app-chip-muted"
            style={{ fontSize: "0.78rem" }}
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function MatchesList({ matches, loading }) {
  if (loading) {
    return <p className="text-helper mb-0">Loading suggested collaborators…</p>;
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="text-helper">
        No matches yet. Save and refine your profile (niche, language, country)
        to unlock better recommendations.
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="mb-0">Suggested collaborators</h5>
          <p className="text-helper mb-0">
            Curated creators who share your niche, language or location.
          </p>
        </div>
        <span className="badge bg-light text-dark border">
          {matches.length} match{matches.length > 1 ? "es" : ""} found
        </span>
      </div>

      <div className="d-flex flex-column gap-3">
        {matches.map((m) => (
          <div key={m._id} className="match-card p-3">
            <div className="d-flex justify-content-between gap-3 mb-2">
              {/* Left: identity, clickable name */}
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <h6 className="mb-0">
                    <Link
                      to={`/profile/${m.user?._id}`}
                      className="text-decoration-none"
                    >
                      {m.user?.name || "Creator"}
                    </Link>
                  </h6>
                  {m.country && (
                    <span className="badge bg-light text-dark border">
                      {m.city ? `${m.city}, ` : ""}
                      {m.country}
                    </span>
                  )}
                </div>
                {m.user?.email && (
                  <small className="text-helper">
                    {m.user.email}
                  </small>
                )}
              </div>

              {/* Right: stats */}
              <div className="text-end">
                <div className="mb-1">
                  <small className="text-helper d-block">
                    Follower range
                  </small>
                  <span className="app-chip">
                    {m.followerRange || "N/A"}
                  </span>
                </div>
                <div>
                  <small className="text-helper d-block">
                    Avg views
                  </small>
                  <span className="app-chip app-chip-muted">
                    {m.avgViewsRange || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Bio */}
            {m.bio && (
              <p className="mb-2" style={{ fontSize: "0.9rem" }}>
                {m.bio}
              </p>
            )}

            {/* Tags */}
            <div className="mb-2">
              <BadgeList items={m.niche || []} label="Niches" />
              <BadgeList items={m.platforms || []} label="Platforms" />
              <BadgeList items={m.languages || []} label="Languages" />
            </div>

            {/* Social links */}
            <div className="mt-2 d-flex flex-wrap gap-2">
              {m.socialLinks?.youtube && (
                <a
                  href={m.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-danger"
                >
                  YouTube
                </a>
              )}
              {m.socialLinks?.instagram && (
                <a
                  href={m.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-primary"
                >
                  Instagram
                </a>
              )}
              {m.socialLinks?.tiktok && (
                <a
                  href={m.socialLinks.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-dark"
                >
                  TikTok
                </a>
              )}
              {m.socialLinks?.twitter && (
                <a
                  href={m.socialLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-info"
                >
                  Twitter
                </a>
              )}
              {m.socialLinks?.other && (
                <a
                  href={m.socialLinks.other}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-outline-secondary"
                >
                  Link
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MatchesList;

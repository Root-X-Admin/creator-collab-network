// client/src/pages/LandingPage.js
import { Link } from "react-router-dom";

function LandingPage() {
  return (
    <div className="container hero-section">
      <div className="row align-items-center g-4">
        {/* Left side: main hero copy */}
        <div className="col-lg-6">
          <div className="hero-badge mb-3">
            <span>✨ Creator-to-creator, not ads</span>
          </div>

          <h1 className="hero-title mb-3">
            Smart collaboration network
            <br />
            for serious creators.
          </h1>

          <p className="hero-subtitle mb-3">
            Find niche-aligned creators, match on audience and goals, and send
            structured collaboration requests instead of random DMs.
          </p>

          <div className="hero-metrics">
            <div className="hero-metric">
              <span className="hero-metric-strong">Creator-first</span>
              Built for creators who want growth, not just brand deals.
            </div>
            <div className="hero-metric">
              <span className="hero-metric-strong">Data-based</span>
              Match by niche, platforms, follower range, and language.
            </div>
            <div className="hero-metric">
              <span className="hero-metric-strong">Trust-driven</span>
              Verified via linked social accounts and transparent profiles.
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mt-4">
            <Link to="/register" className="btn btn-primary">
              Get started free
            </Link>
            <Link to="/login" className="btn btn-outline-secondary">
              I already have an account
            </Link>
          </div>

          <p className="text-helper mt-3 mb-0">
            No paywall for micro-creators. Just honest, data-backed
            collaboration opportunities.
          </p>
        </div>

        {/* Right side: product preview / animated-ish card stack */}
        <div className="col-lg-6">
          <div
            className="app-card p-4 bg-white"
            style={{
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div className="app-card-header mb-3">
              <div>
                <div className="app-chip app-chip-muted mb-1">
                  Live collab feed (preview)
                </div>
                <h5 className="mb-0">Opportunities creators are posting</h5>
              </div>
              <span className="text-helper">Updated in real-time</span>
            </div>

            <div className="d-flex flex-column gap-3">
              <div
                className="match-card p-3"
                style={{
                  transform: "translateY(0)",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                }}
              >
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>Design & productivity</strong>
                    <p className="mb-1 text-helper">
                      Figma tutorials · Notion workflows · Freelance tips
                    </p>
                  </div>
                  <span className="badge bg-light text-dark border">
                    10k–50k followers
                  </span>
                </div>
                <small className="text-helper">
                  “Looking for a YouTube creator to co-host a mini series on
                  creative workflows. Cross-promotion on both channels.”
                </small>
              </div>

              <div
                className="match-card p-3"
                style={{
                  transform: "translateX(8px)",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                }}
              >
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>Fitness & habit building</strong>
                    <p className="mb-1 text-helper">
                      Short-form Reels · Hindi + English · Remote-friendly
                    </p>
                  </div>
                  <span className="badge bg-light text-dark border">
                    0–10k followers
                  </span>
                </div>
                <small className="text-helper">
                  “Micro-creators who want to co-run a 30-day challenge and
                  share content calendars.”
                </small>
              </div>

              <div
                className="match-card p-3"
                style={{
                  transform: "translateX(16px)",
                  transition: "transform 0.25s ease, box-shadow 0.25s ease",
                }}
              >
                <div className="d-flex justify-content-between">
                  <div>
                    <strong>Dev & cybersec</strong>
                    <p className="mb-1 text-helper">
                      YouTube tutorials · English · Collab on playlists
                    </p>
                  </div>
                  <span className="badge bg-light text-dark border">
                    50k–100k followers
                  </span>
                </div>
                <small className="text-helper">
                  “Looking for someone to co-create a series on web app
                  security, bug bounty journeys and real CVEs.”
                </small>
              </div>
            </div>

            {/* Soft background accent circle */}
            <div
              style={{
                position: "absolute",
                right: "-40px",
                bottom: "-40px",
                width: "140px",
                height: "140px",
                borderRadius: "999px",
                background:
                  "radial-gradient(circle at 30% 30%, rgba(37,99,235,0.18), transparent)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;

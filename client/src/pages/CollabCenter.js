// client/src/pages/CollabCenter.js
import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function CollabCenter() {
  const { user } = useContext(AuthContext);

  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [respondingId, setRespondingId] = useState(null);
  const [activeTab, setActiveTab] = useState("inbox"); // inbox | sent | active

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [inRes, outRes] = await Promise.all([
        api.get("/api/collabs/incoming"),
        api.get("/api/collabs/outgoing"),
      ]);
      setIncoming(inRes.data.requests || []);
      setOutgoing(outRes.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load collaboration activity."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRespond = async (id, action) => {
    setRespondingId(id);
    try {
      await api.post(`/api/collabs/${id}/respond`, { action });
      await loadData();
    } catch (err) {
      console.error("Respond error", err);
    } finally {
      setRespondingId(null);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  // Merge incoming + outgoing to compute "active collaborations"
  const activeCollabs = useMemo(() => {
    const acceptedIncoming = incoming.filter((r) => r.status === "accepted");
    const acceptedOutgoing = outgoing.filter((r) => r.status === "accepted");
    const merged = [...acceptedIncoming, ...acceptedOutgoing];

    return merged.map((r) => {
      let otherUser;
      let direction;

      if (user && r.from && r.to) {
        if (String(r.from._id) === String(user.id)) {
          otherUser = r.to;
          direction = "sent";
        } else {
          otherUser = r.from;
          direction = "incoming";
        }
      } else {
        otherUser = r.to || r.from;
        direction = "unknown";
      }

      return {
        _id: r._id,
        otherUser,
        direction,
        message: r.message,
        createdAt: r.createdAt,
      };
    });
  }, [incoming, outgoing, user]);

  const inboxPendingCount = incoming.filter((r) => r.status === "pending").length;
  const sentPendingCount = outgoing.filter((r) => r.status === "pending").length;
  const activeCount = activeCollabs.length;

  return (
    <div className="container py-4">
      <div className="dashboard-header mb-3">
        <h2 className="dashboard-title mb-1">Collaboration center</h2>
        <p className="text-helper mb-0">
          Manage collaboration requests, see your active collabs, and jump into chats.
        </p>
      </div>

      {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}

      {/* Tabs */}
      <div className="mb-3">
        <div className="d-inline-flex border rounded-pill overflow-hidden bg-white">
          <button
            type="button"
            className={`btn btn-sm rounded-pill ${
              activeTab === "inbox" ? "btn-primary" : "btn-light"
            }`}
            onClick={() => setActiveTab("inbox")}
          >
            Inbox
            {inboxPendingCount > 0 && (
              <span className="badge bg-light text-dark ms-1">
                {inboxPendingCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill ${
              activeTab === "sent" ? "btn-primary" : "btn-light"
            }`}
            onClick={() => setActiveTab("sent")}
          >
            Sent
            {sentPendingCount > 0 && (
              <span className="badge bg-light text-dark ms-1">
                {sentPendingCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill ${
              activeTab === "active" ? "btn-primary" : "btn-light"
            }`}
            onClick={() => setActiveTab("active")}
          >
            Active collabs
            {activeCount > 0 && (
              <span className="badge bg-light text-dark ms-1">
                {activeCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-helper">Loading collaboration activity…</p>
      ) : (
        <>
          {/* Inbox tab */}
          {activeTab === "inbox" && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="app-card p-3">
                  <div className="d-flex justify-content-between mb-2">
                    <h5 className="mb-0">Inbox</h5>
                    <span className="badge bg-light text-dark border">
                      {incoming.length}
                    </span>
                  </div>
                  <p className="text-helper mb-3">
                    These are requests other creators have sent you. Accept the ones
                    that align with your audience and style.
                  </p>

                  {incoming.length === 0 ? (
                    <p className="text-helper mb-0">
                      No collaboration requests yet. Keep your profile strong to
                      attract the right creators.
                    </p>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {incoming.map((r) => (
                        <div key={r._id} className="match-card p-3">
                          <div className="d-flex justify-content-between mb-1">
                            <div>
                              <Link
                                to={`/profile/${r.from._id}`}
                                className="text-decoration-none"
                              >
                                <strong>{r.from.name}</strong>
                              </Link>
                              <p className="text-helper mb-0">{r.from.email}</p>
                              <small className="text-helper">
                                Requested on {formatDate(r.createdAt)}
                              </small>
                            </div>
                            <span className="badge bg-light text-dark border text-capitalize">
                              {r.status}
                            </span>
                          </div>

                          {r.message && (
                            <p className="text-helper mb-2">
                              &quot;{r.message}&quot;
                            </p>
                          )}

                          {r.status === "pending" && (
                            <div className="d-flex gap-2 mt-1">
                              <button
                                className="btn btn-sm btn-primary"
                                disabled={respondingId === r._id}
                                onClick={() => handleRespond(r._id, "accept")}
                              >
                                {respondingId === r._id
                                  ? "Accepting..."
                                  : "Accept"}
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary"
                                disabled={respondingId === r._id}
                                onClick={() => handleRespond(r._id, "reject")}
                              >
                                {respondingId === r._id
                                  ? "Rejecting..."
                                  : "Reject"}
                              </button>
                            </div>
                          )}

                          {r.status === "accepted" && (
                            <div className="mt-2">
                              {/* 🔁 open this collab directly in /messages */}
                              <Link
                                to={`/messages?collabId=${r._id}`}
                                className="btn btn-sm btn-outline-primary"
                              >
                                Open chat
                              </Link>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="app-card p-3">
                  <h6 className="mb-2">Tips for accepting collabs</h6>
                  <ul className="text-helper mb-0">
                    <li>Check if your niches and audience overlap.</li>
                    <li>Look at their profile and social links before accepting.</li>
                    <li>Only accept if you’d genuinely enjoy creating together.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Sent tab */}
          {activeTab === "sent" && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="app-card p-3">
                  <div className="d-flex justify-content-between mb-2">
                    <h5 className="mb-0">Requests you sent</h5>
                    <span className="badge bg-light text-dark border">
                      {outgoing.length}
                    </span>
                  </div>
                  <p className="text-helper mb-3">
                    Keep track of who you&apos;ve reached out to and which collabs
                    are waiting for a response.
                  </p>

                  {outgoing.length === 0 ? (
                    <p className="text-helper mb-0">
                      You haven&apos;t sent any collaboration requests yet. Explore
                      matches on your dashboard and start reaching out.
                    </p>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {outgoing.map((r) => (
                        <div key={r._id} className="match-card p-3">
                          <div className="d-flex justify-content-between mb-1">
                            <div>
                              <Link
                                to={`/profile/${r.to._id}`}
                                className="text-decoration-none"
                              >
                                <strong>{r.to.name}</strong>
                              </Link>
                              <p className="text-helper mb-0">{r.to.email}</p>
                              <small className="text-helper">
                                Sent on {formatDate(r.createdAt)}
                              </small>
                            </div>
                            <span className="badge bg-light text-dark border text-capitalize">
                              {r.status}
                            </span>
                          </div>

                          {r.message && (
                            <p className="text-helper mb-2">
                              You said: &quot;{r.message}&quot;
                            </p>
                          )}

                          {r.status === "accepted" && (
                            <div className="mt-2">
                              {/* 🔁 open this collab directly in /messages */}
                              <Link
                                to={`/messages?collabId=${r._id}`}
                                className="btn btn-sm btn-outline-primary"
                              >
                                Open chat
                              </Link>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="app-card p-3">
                  <h6 className="mb-2">Make your requests stand out</h6>
                  <ul className="text-helper mb-0">
                    <li>Mention a specific idea, not just “let&apos;s collab”.</li>
                    <li>Explain why their content fits well with yours.</li>
                    <li>Keep messages short, clear, and respectful.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Active collabs tab */}
          {activeTab === "active" && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="app-card p-3">
                  <div className="d-flex justify-content-between mb-2">
                    <h5 className="mb-0">Active collaborations</h5>
                    <span className="badge bg-light text-dark border">
                      {activeCount}
                    </span>
                  </div>
                  <p className="text-helper mb-3">
                    These are collaborations where both sides agreed. Open the chat
                    to coordinate details and keep everything in one place.
                  </p>

                  {activeCollabs.length === 0 ? (
                    <p className="text-helper mb-0">
                      No active collaborations yet. Once a request is accepted,
                      it will appear here.
                    </p>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {activeCollabs.map((c) => (
                        <div key={c._id} className="match-card p-3">
                          <div className="d-flex justify-content-between mb-1">
                            <div>
                              <Link
                                to={`/profile/${c.otherUser._id}`}
                                className="text-decoration-none"
                              >
                                <strong>{c.otherUser.name}</strong>
                              </Link>
                              <p className="text-helper mb-0">
                                {c.otherUser.email}
                              </p>
                              <small className="text-helper">
                                {c.direction === "sent"
                                  ? "You initiated this collab"
                                  : "They invited you"}
                                {" · "}
                                Accepted on {formatDate(c.createdAt)}
                              </small>
                            </div>
                          </div>

                          {c.message && (
                            <p className="text-helper mb-2">
                              First message: &quot;{c.message}&quot;
                            </p>
                          )}

                          <div className="mt-1">
                            {/* 🔁 open this collab directly in /messages */}
                            <Link
                              to={`/messages?collabId=${c._id}`}
                              className="btn btn-sm btn-outline-primary me-2"
                            >
                              Open chat
                            </Link>
                            <span className="text-helper">
                              Use this chat to share briefs, timelines and links.
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-lg-4">
                <div className="app-card p-3">
                  <h6 className="mb-2">Keep collabs healthy</h6>
                  <ul className="text-helper mb-0">
                    <li>Agree on roles, timeline and deliverables upfront.</li>
                    <li>Keep all important decisions inside the chat as record.</li>
                    <li>Be transparent about posting dates and expectations.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CollabCenter;

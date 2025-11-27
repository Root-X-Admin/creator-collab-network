// client/src/pages/CollabCenter.js
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function CollabCenter() {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [respondingId, setRespondingId] = useState(null);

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

  return (
    <div className="container py-4">
      <div className="dashboard-header mb-3">
        <h2 className="dashboard-title mb-1">Collaboration center</h2>
        <p className="text-helper mb-0">
          See who wants to collaborate with you and keep track of the requests
          you&apos;ve sent.
        </p>
      </div>

      {error && <div className="alert alert-danger py-2 mb-3">{error}</div>}

      {loading ? (
        <p className="text-helper">Loading collaboration requests…</p>
      ) : (
        <div className="row g-4">
          {/* Incoming */}
          <div className="col-lg-6">
            <div className="app-card p-3">
              <div className="d-flex justify-content-between mb-2">
                <h5 className="mb-0">Incoming requests</h5>
                <span className="badge bg-light text-dark border">
                  {incoming.length}
                </span>
              </div>
              {incoming.length === 0 ? (
                <p className="text-helper mb-0">
                  No one has requested a collaboration yet. Keep your profile
                  sharp to attract the right creators.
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
                        <div className="d-flex gap-2">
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
                          <Link
                            to={`/collabs/${r._id}/chat`}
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

          {/* Outgoing */}
          <div className="col-lg-6">
            <div className="app-card p-3">
              <div className="d-flex justify-content-between mb-2">
                <h5 className="mb-0">Requests you sent</h5>
                <span className="badge bg-light text-dark border">
                  {outgoing.length}
                </span>
              </div>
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
                        </div>
                        <span className="badge bg-light text-dark border text-capitalize">
                          {r.status}
                        </span>
                      </div>

                      {r.message && (
                        <p className="text-helper mb-0">
                          You said: &quot;{r.message}&quot;
                        </p>
                      )}

                      {r.status === "accepted" && (
                        <div className="mt-2">
                          <Link
                            to={`/collabs/${r._id}/chat`}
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
        </div>
      )}
    </div>
  );
}

export default CollabCenter;

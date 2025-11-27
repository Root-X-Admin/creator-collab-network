// client/src/pages/CollabChatPage.js
import { useContext, useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function CollabChatPage() {
  const { collabId } = useParams();
  const { user } = useContext(AuthContext);

  const [collab, setCollab] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");

  const [isTypingSelf, setIsTypingSelf] = useState(false);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const myId = user?.id;

  const otherUser =
    collab && myId
      ? String(collab.from._id) === String(myId)
        ? collab.to
        : collab.from
      : null;

  const formatTime = (iso) => {
    try {
      return new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const fetchMessages = async (withLoading = true) => {
    if (!collabId) return;
    if (withLoading) setLoading(true);
    setError("");
    try {
      const res = await api.get(`/api/messages/collab/${collabId}`);
      setCollab(res.data.collab);
      setConversation(res.data.conversation);
      setMessages(res.data.messages || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load messages for this collaboration."
      );
    } finally {
      if (withLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages(true);
    // simple polling for new messages / read status / typing
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 4000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collabId]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendTypingStatus = async (isTyping) => {
    try {
      await api.post(`/api/messages/collab/${collabId}/typing`, { isTyping });
    } catch {
      // ignore typing errors
    }
  };

  const handleContentChange = (e) => {
    const value = e.target.value;
    setContent(value);

    if (!conversation) return;

    // start typing
    if (!isTypingSelf && value.trim().length > 0) {
      setIsTypingSelf(true);
      sendTypingStatus(true);
    }

    // reset timer
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTypingSelf(false);
      sendTypingStatus(false);
    }, 1500);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true);
    try {
      const res = await api.post(`/api/messages/collab/${collabId}`, {
        content,
      });
      setMessages((prev) => [...prev, res.data.message]);
      setContent("");
      // stop typing status when sending
      setIsTypingSelf(false);
      sendTypingStatus(false);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not send your message."
      );
    } finally {
      setSending(false);
    }
  };

  const otherIsTyping =
    otherUser &&
    conversation?.typingBy?.some(
      (u) => String(u._id) === String(otherUser._id)
    );

  return (
    <div className="container py-4">
      {loading && !messages.length && !error ? (
        <p className="text-helper">Loading collaboration chat…</p>
      ) : error ? (
        <div className="app-card p-4">
          <p className="mb-2">{error}</p>
          <Link to="/collabs" className="btn btn-outline-secondary btn-sm">
            Back to collab center
          </Link>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="dashboard-title mb-1">
                Chat with {otherUser?.name || "creator"}
              </h2>
              <p className="text-helper mb-0">
                Messages here are kept as a record of your collaboration. They
                cannot be deleted.
              </p>
            </div>
            <Link to="/collabs" className="btn btn-outline-secondary btn-sm">
              Back to collab center
            </Link>
          </div>

          {/* Chat area */}
          <div
            className="app-card"
            style={{
              height: "70vh",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              className="card-body"
              style={{
                overflowY: "auto",
                paddingBottom: "0.75rem",
              }}
            >
              {messages.length === 0 ? (
                <p className="text-helper">
                  No messages yet. Start the conversation by sending the first
                  message.
                </p>
              ) : (
                messages.map((m) => {
                  const isMine = String(m.sender._id) === String(myId);

                  let ticks = "";
                  if (isMine && otherUser) {
                    const readByIds = (m.readBy || []).map((u) =>
                      String(u._id)
                    );
                    if (readByIds.includes(String(otherUser._id))) {
                      ticks = "✓✓"; // seen by other
                    } else {
                      ticks = "✓"; // sent, not yet seen
                    }
                  }

                  return (
                    <div
                      key={m._id}
                      className="mb-2 d-flex"
                      style={{
                        justifyContent: isMine ? "flex-end" : "flex-start",
                      }}
                    >
                      <div
                        style={{
                          maxWidth: "70%",
                          borderRadius: 16,
                          padding: "0.45rem 0.75rem",
                          background: isMine ? "#2563eb" : "#e5e7eb",
                          color: isMine ? "white" : "#111827",
                        }}
                      >
                        {!isMine && (
                          <small className="d-block text-helper mb-1">
                            {m.sender.name}
                          </small>
                        )}
                        <div style={{ fontSize: "0.9rem" }}>{m.content}</div>
                        <div
                          style={{
                            fontSize: "0.75rem",
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 4,
                            marginTop: 2,
                            opacity: 0.85,
                          }}
                        >
                          <span>{formatTime(m.createdAt)}</span>
                          {isMine && <span>{ticks}</span>}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Typing indicator */}
            {otherIsTyping && (
              <div
                className="px-3 pb-2 text-helper"
                style={{ fontSize: "0.8rem" }}
              >
                {otherUser?.name || "Creator"} is typing…
              </div>
            )}

            {/* Input */}
            <div className="border-top p-3">
              <form
                onSubmit={handleSend}
                className="d-flex align-items-center gap-2"
              >
                <textarea
                  className="form-control"
                  rows={1}
                  value={content}
                  onChange={handleContentChange}
                  placeholder="Type your message…"
                  style={{ resize: "none" }}
                />
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={sending || !content.trim()}
                >
                  {sending ? "Sending…" : "Send"}
                </button>
              </form>
              <p className="text-helper mt-2 mb-0">
                Messages are permanent and can’t be deleted by either side.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CollabChatPage;

// client/src/pages/MessagesPage.js
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function MessagesPage() {
  const { user } = useContext(AuthContext);
  const myId = user?.id;

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCollabId = searchParams.get("collabId") || null;

  const [conversations, setConversations] = useState([]);
  const [convLoading, setConvLoading] = useState(true);
  const [convError, setConvError] = useState("");

  const [selectedCollabId, setSelectedCollabId] = useState(initialCollabId);
  const [selectedOtherUser, setSelectedOtherUser] = useState(null);

  const [collab, setCollab] = useState(null);
  const [conversationMeta, setConversationMeta] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [msgError, setMsgError] = useState("");
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  const [isTypingSelf, setIsTypingSelf] = useState(false);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const formatTime = (iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const formatDateShort = (iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString([], {
        month: "short",
        day: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const loadConversations = async () => {
    setConvLoading(true);
    setConvError("");
    try {
      const res = await api.get("/api/messages/conversations");
      setConversations(res.data.conversations || []);
    } catch (err) {
      setConvError(
        err.response?.data?.message || "Could not load your conversations."
      );
    } finally {
      setConvLoading(false);
    }
  };

  const loadMessages = async (collabId, withLoading = true) => {
    if (!collabId) return;
    if (withLoading) setMsgLoading(true);
    setMsgError("");
    try {
      const res = await api.get(`/api/messages/collab/${collabId}`);
      setCollab(res.data.collab);
      setConversationMeta(res.data.conversation);
      setMessages(res.data.messages || []);

      // ✅ derive other user from collab, not only conversation list
      let otherFromCollab = null;
      if (res.data.collab && myId) {
        const c = res.data.collab;
        if (String(c.from._id) === String(myId)) {
          otherFromCollab = c.to;
        } else {
          otherFromCollab = c.from;
        }
      } else if (res.data.collab) {
        otherFromCollab = res.data.collab.to || res.data.collab.from;
      }

      const convFromList = conversations.find((c) => c.collabId === collabId);
      setSelectedOtherUser(convFromList?.otherUser || otherFromCollab || null);
    } catch (err) {
      setMsgError(
        err.response?.data?.message ||
          "Could not load messages for this collaboration."
      );
    } finally {
      if (withLoading) setMsgLoading(false);
    }
  };

  // load conversations + poll
  useEffect(() => {
    loadConversations();

    const interval = setInterval(() => {
      loadConversations();
      if (selectedCollabId) {
        loadMessages(selectedCollabId, false);
      }
    }, 5000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCollabId]);

  // if /messages?collabId=... -> open that chat on mount
  useEffect(() => {
    if (initialCollabId) {
      setSelectedCollabId(initialCollabId);
      loadMessages(initialCollabId, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCollabId]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendTypingStatus = async (isTyping) => {
    try {
      if (!selectedCollabId) return;
      await api.post(`/api/messages/collab/${selectedCollabId}/typing`, {
        isTyping,
      });
    } catch {
      // ignore typing errors
    }
  };

  const handleContentChange = (e) => {
    const value = e.target.value;
    setContent(value);

    if (!conversationMeta) return;

    if (!isTypingSelf && value.trim().length > 0) {
      setIsTypingSelf(true);
      sendTypingStatus(true);
    }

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
    if (!content.trim() || !selectedCollabId) return;
    setSending(true);
    try {
      const res = await api.post(`/api/messages/collab/${selectedCollabId}`, {
        content,
      });
      setMessages((prev) => [...prev, res.data.message]);
      setContent("");
      setIsTypingSelf(false);
      sendTypingStatus(false);
      loadConversations();
    } catch (err) {
      setMsgError(
        err.response?.data?.message || "Could not send your message."
      );
    } finally {
      setSending(false);
    }
  };

  const handleSelectConversation = (collabId) => {
    setSelectedCollabId(collabId);
    setMsgError("");
    setContent("");
    setSearchParams({ collabId });
    loadMessages(collabId, true);
  };

  const selectedTypingUsers =
    conversationMeta?.typingBy?.filter(
      (u) => String(u._id) !== String(myId)
    ) || [];

  const otherIsTyping =
    selectedTypingUsers.length > 0 && selectedOtherUser
      ? selectedTypingUsers.some(
          (u) => String(u._id) === String(selectedOtherUser._id)
        )
      : false;

  const conversationsWithFallback = useMemo(() => {
    return conversations.map((c) => ({
      ...c,
      displayTime: c.lastMessage
        ? formatTime(c.lastMessage.createdAt)
        : formatDateShort(c.lastCreatedAt),
    }));
  }, [conversations]);

  return (
    <div className="container py-4">
      <div className="dashboard-header mb-3">
        <h2 className="dashboard-title mb-1">Messages</h2>
        <p className="text-helper mb-0">
          Continue your collaboration conversations in one place.
        </p>
      </div>

      {convError && (
        <div className="alert alert-danger py-2 mb-3">{convError}</div>
      )}

      <div className="app-card" style={{ minHeight: "70vh" }}>
        <div className="row g-0">
          {/* Left pane - conversations list */}
          <div className="col-md-4 border-end">
            <div className="p-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">Conversations</h6>
                <span className="badge bg-light text-dark border">
                  {conversations.length}
                </span>
              </div>
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                placeholder="Search (soon)"
                disabled
              />
            </div>

            <div
              style={{
                maxHeight: "60vh",
                overflowY: "auto",
              }}
            >
              {convLoading && conversations.length === 0 ? (
                <p className="text-helper px-3">Loading conversations…</p>
              ) : conversationsWithFallback.length === 0 ? (
                <p className="text-helper px-3">
                  No active conversations yet. Once a collaboration is accepted and
                  you start messaging, you&apos;ll see it here.
                </p>
              ) : (
                conversationsWithFallback.map((c) => (
                  <button
                    key={c.collabId}
                    type="button"
                    className="w-100 text-start border-0 bg-transparent"
                    onClick={() => handleSelectConversation(c.collabId)}
                  >
                    <div
                      className="px-3 py-2"
                      style={{
                        backgroundColor:
                          selectedCollabId === c.collabId
                            ? "#eef2ff"
                            : "transparent",
                        borderLeft:
                          selectedCollabId === c.collabId
                            ? "3px solid #4f46e5"
                            : "3px solid transparent",
                      }}
                    >
                      <div className="d-flex justify-content-between">
                        <div>
                          <div
                            style={{
                              fontSize: "0.9rem",
                              fontWeight: 500,
                            }}
                          >
                            {c.otherUser.name}
                          </div>
                          <div
                            className="text-helper text-truncate"
                            style={{ maxWidth: "180px", fontSize: "0.8rem" }}
                          >
                            {c.lastMessage
                              ? c.lastMessage.content
                              : "No messages yet"}
                          </div>
                        </div>
                        <div className="text-end">
                          <div
                            className="text-helper"
                            style={{ fontSize: "0.75rem" }}
                          >
                            {c.displayTime}
                          </div>
                          {c.unreadCount > 0 && (
                            <span className="badge rounded-pill bg-primary mt-1">
                              {c.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right pane - active chat */}
          <div className="col-md-8">
            {selectedCollabId && selectedOtherUser ? (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Chat header */}
                <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
                  <div>
                    <div style={{ fontWeight: 500 }}>
                      {selectedOtherUser.name}
                    </div>
                    <div
                      className="text-helper"
                      style={{ fontSize: "0.8rem" }}
                    >
                      Messages here are kept as a record of your collaboration.
                    </div>
                  </div>
                  <Link
                    to={`/profile/${selectedOtherUser._id}`}
                    className="btn btn-sm btn-outline-secondary"
                  >
                    View profile
                  </Link>
                </div>

                {/* Chat body */}
                <div
                  className="px-3 pt-3"
                  style={{
                    flex: 1,
                    overflowY: "auto",
                  }}
                >
                  {msgLoading && messages.length === 0 ? (
                    <p className="text-helper">Loading messages…</p>
                  ) : msgError ? (
                    <p className="text-helper text-danger">{msgError}</p>
                  ) : messages.length === 0 ? (
                    <p className="text-helper">
                      No messages yet. Start the conversation by sending the first
                      message.
                    </p>
                  ) : (
                    messages.map((m) => {
                      const isMine = String(m.sender._id) === String(myId);

                      let ticks = "";
                      if (isMine && selectedOtherUser) {
                        const readByIds = (m.readBy || []).map((u) =>
                          String(u._id)
                        );
                        if (readByIds.includes(String(selectedOtherUser._id))) {
                          ticks = "✓✓";
                        } else {
                          ticks = "✓";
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
                              maxWidth: "75%",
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
                            <div style={{ fontSize: "0.9rem" }}>
                              {m.content}
                            </div>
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
                    className="px-3 pb-1 text-helper"
                    style={{ fontSize: "0.8rem" }}
                  >
                    {selectedOtherUser.name} is typing…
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
            ) : (
              <div className="h-100 d-flex flex-column justify-content-center align-items-center p-4">
                <h5 className="mb-2">No conversation selected</h5>
                <p className="text-helper mb-3 text-center">
                  Choose a creator from the left to view your messages. When a
                  collaboration is accepted and you start chatting, it will appear
                  here.
                </p>
                <Link to="/dashboard" className="btn btn-outline-primary btn-sm">
                  Discover collaborators
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MessagesPage;

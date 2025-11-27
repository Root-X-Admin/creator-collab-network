// client/src/components/AppNavbar.js
import { useContext, useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";

function AppNavbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadFromUsers, setUnreadFromUsers] = useState(0);
  const menuRef = useRef(null);

  // close dropdown when route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, [menuOpen]);

  // poll unread messages summary
  useEffect(() => {
    if (!user) {
      setUnreadFromUsers(0);
      return;
    }

    const fetchUnread = async () => {
      try {
        const res = await api.get("/api/messages/unread-summary");
        setUnreadFromUsers(res.data.unreadFromUsers || 0);
      } catch (err) {
        // ignore errors silently for navbar
        // console.error("Unread summary error", err);
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 8000); // every 8s

    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const handleProfileClick = () => {
    if (user?.id) {
      navigate(`/profile/${user.id}`);
    }
  };

  const handleDashboardClick = () => {
    navigate("/dashboard");
  };

  const handleCollabsClick = () => {
    navigate("/collabs");
  };

  const handleMessagesClick = () => {
    // for now, messages overview is Collab center with chats
    navigate("/collabs");
  };

  const firstName = user?.name?.split(" ")[0] || "Creator";
  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "C";

  return (
    <nav className="navbar fixed-top app-navbar">
      <div className="container d-flex justify-content-between align-items-center">
        {/* Brand */}
        <Link to="/" className="navbar-brand app-navbar-brand">
          <span>CreatorMatch</span>
          <span className="app-navbar-badge">beta</span>
        </Link>

        <div className="d-flex align-items-center gap-2">
          {/* Messages button for logged-in users */}
          {user && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary position-relative"
              onClick={handleMessagesClick}
            >
              Messages
              {unreadFromUsers > 0 && (
                <span
                  className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                  style={{ fontSize: "0.7rem" }}
                >
                  {unreadFromUsers}
                </span>
              )}
            </button>
          )}

          {/* Auth buttons */}
          {!user && (
            <>
              <Link to="/login" className="btn btn-sm btn-outline-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary">
                Get started
              </Link>
            </>
          )}

          {/* Logged-in user controls */}
          {user && (
            <>
              {/* Profile button outside (as requested) */}
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={handleProfileClick}
              >
                Profile
              </button>

              {/* Avatar + dropdown */}
              <div className="position-relative" ref={menuRef}>
                <button
                  type="button"
                  className="btn btn-sm btn-light d-flex align-items-center gap-2"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "999px",
                      background:
                        "linear-gradient(135deg, #2563eb, #4f46e5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {initials}
                  </div>
                  <span style={{ fontSize: "0.85rem" }}>{firstName}</span>
                  <span style={{ fontSize: "0.65rem" }}>▾</span>
                </button>

                {menuOpen && (
                  <div
                    className="dropdown-menu show dropdown-menu-end shadow app-navbar-menu"
                    style={{
                      minWidth: 220,
                      marginTop: 8,
                    }}
                  >
                    <div className="px-3 py-2 border-bottom">
                      <div
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 500,
                        }}
                      >
                        {user.name}
                      </div>
                      <div
                        className="text-helper"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {user.email}
                      </div>
                    </div>

                    {/* Dashboard inside dropdown now */}
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={handleDashboardClick}
                    >
                      Dashboard
                    </button>

                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={handleCollabsClick}
                    >
                      Collaboration center
                    </button>

                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => alert("Settings coming soon")}
                    >
                      Settings (soon)
                    </button>

                    <div className="dropdown-divider" />

                    <button
                      type="button"
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;

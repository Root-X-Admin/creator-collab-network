// client/src/components/AppNavbar.js
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function AppNavbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  const onDashboard = location.pathname.startsWith("/dashboard");

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    setOpen(false);
    navigate("/dashboard"); // or a dedicated /profile later
  };

  const handleSettingsClick = () => {
    setOpen(false);
    // placeholder route for future settings page
    navigate("/dashboard"); 
  };

  const handleNotificationsClick = () => {
    setOpen(false);
    // placeholder route for future notifications page
    navigate("/dashboard");
  };

  return (
    <nav className="navbar fixed-top app-navbar">
      <div className="container">
        <Link to="/" className="navbar-brand app-navbar-brand">
          <span>CreatorMatch</span>
          <span className="app-navbar-badge">beta</span>
        </Link>

        <div className="d-flex align-items-center gap-2">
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

          {user && (
            <>
              {!onDashboard && (
                <Link
                  to="/dashboard"
                  className="btn btn-sm btn-outline-primary"
                >
                  Dashboard
                </Link>
              )}

              <div className="dropdown" ref={dropdownRef}>
                <button
                  className="btn btn-sm btn-light dropdown-toggle"
                  type="button"
                  onClick={() => setOpen((prev) => !prev)}
                  aria-expanded={open}
                >
                  <span className="me-1">
                    {user.name?.split(" ")[0] || "Creator"}
                  </span>
                </button>
                <ul
                  className={`dropdown-menu dropdown-menu-end ${
                    open ? "show" : ""
                  }`}
                >
                  <li className="px-3 py-2 small text-muted border-bottom">
                    {user.email}
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      type="button"
                      onClick={handleProfileClick}
                    >
                      Profile
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      type="button"
                      onClick={handleSettingsClick}
                    >
                      Settings
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
                      type="button"
                      onClick={handleNotificationsClick}
                    >
                      Notifications
                    </button>
                  </li>
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button
                      className="dropdown-item text-danger"
                      type="button"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default AppNavbar;

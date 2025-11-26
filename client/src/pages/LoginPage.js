import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.post("/api/auth/login", form);
      login(res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid credentials, try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="card-body">
          <div className="mb-4 text-center">
            <div className="app-chip app-chip-muted mb-2" style={{ fontSize: "0.78rem" }}>
              Sign in to your workspace
            </div>
            <h3 className="mb-1">Welcome back, creator</h3>
            <p className="text-helper mb-0">
              Access your profile, matches and collaboration opportunities.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 mb-3">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="mb-2">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
              />
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-helper">
                Use the same email you used to sign up.
              </span>
              {/* Placeholder for future "Forgot password?" */}
              {/* <button type="button" className="btn btn-link btn-sm p-0">
                Forgot password?
              </button> */}
            </div>

            <button
              className="btn btn-primary w-100"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Signing you in..." : "Login"}
            </button>
          </form>

          <p className="mt-3 text-center text-helper mb-0">
            Don&apos;t have an account?{" "}
            <Link to="/register">Create a creator profile</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";

function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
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
      const res = await api.post("/api/auth/register", form);
      login(res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again."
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
            <div
              className="app-chip app-chip-muted mb-2"
              style={{ fontSize: "0.78rem" }}
            >
              Join the creator network
            </div>
            <h3 className="mb-1">Create your creator profile</h3>
            <p className="text-helper mb-0">
              Set up your account to get matched with creators who share your
              niche and audience.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 mb-3">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Full name</label>
              <input
                type="text"
                className="form-control"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Ayush Hande"
              />
            </div>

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

            <p className="text-helper mb-3">
              Use a strong password. You&apos;ll complete your creator details
              on the next screen.
            </p>

            <button
              className="btn btn-primary w-100"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Creating your account…" : "Create account"}
            </button>
          </form>

          <p className="mt-3 text-center text-helper mb-0">
            Already part of the network?{" "}
            <Link to="/login">Sign in instead</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;

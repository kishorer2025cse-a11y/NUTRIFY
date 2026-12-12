import React from "react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Leaf, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const registered = Boolean(location.state?.registered);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedUser = await login(form);
      navigate(loggedUser?.role === "admin" ? "/admin" : "/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-art">
        <div className="art-brand"><Leaf /> nutrify.</div>
        <div className="art-copy">
          <span className="eyebrow light">A FRESH START BEGINS HERE</span>
          <h1>Make every<br /><em>meal</em> matter.</h1>
          <p>Understand what you eat, celebrate your progress, and find your own healthy balance.</p>
          <div className="art-orbit">
            <div className="orbit-circle">🥑</div>
            <div className="orbit-small">🍓</div>
            <div className="orbit-leaf">🥬</div>
          </div>
        </div>
        <span className="art-footer">NOURISH YOUR EVERYDAY.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Let's get you<br />back on track.</h2>
          <p className="muted">Sign in to continue your wellness journey.</p>
          {registered && <p className="success-text">Account created successfully. Sign in to continue.</p>}
          <form onSubmit={submit}>
            <label>Email address</label>
            <div className="input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <label>Password</label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="primary-button full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"} <span>→</span>
            </button>
          </form>
          <p className="auth-switch">New to Nutrify? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}

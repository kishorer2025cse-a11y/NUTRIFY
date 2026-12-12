import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, UserRound, Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", age: "", email: "", password: "", height: "", weight: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { age, ...details } = form;
      await register({
        ...details,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        Age: Number(age),
        height: Number(form.height),
        weight: Number(form.weight)
      });
      navigate("/login", { state: { registered: true } });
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
          <span className="eyebrow light">YOUR WELLNESS, YOUR WAY</span>
          <h1>A healthier<br /><em>you</em> starts now.</h1>
          <p>Set your goals, discover nourishing food, and make mindful eating part of your day.</p>
          <div className="register-sticker">✳<span>GOOD<br />ENERGY</span></div>
        </div>
        <span className="art-footer">NOURISH YOUR EVERYDAY.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form">
          <span className="eyebrow">JOIN THE COMMUNITY</span>
          <h2>Create your<br />Nutrify account.</h2>
          <p className="muted">A few details and you're ready to go.</p>
          <form onSubmit={submit}>
            <label>Full name</label>
            <div className="input-wrap">
              <UserRound size={18} />
              <input name="name" placeholder="Your name" value={form.name} onChange={change} required minLength="3" />
            </div>
            <div className="two-inputs">
              <div>
                <label>Age</label>
                <input className="plain-input" name="age" type="number" min="1" placeholder="Age" value={form.age} onChange={change} required />
              </div>
              <div>
                <label>Email</label>
                <input className="plain-input" name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
              </div>
            </div>
            <label>Password</label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input name="password" type="password" placeholder="At least 8 characters" value={form.password} onChange={change} minLength="8" required />
            </div>
            <div className="two-inputs">
              <div>
                <label>Height (cm)</label>
                <input className="plain-input" name="height" type="number" min="1" step="0.1" placeholder="e.g. 170" value={form.height} onChange={change} required />
              </div>
              <div>
                <label>Weight (kg)</label>
                <input className="plain-input" name="weight" type="number" min="1" step="0.1" placeholder="e.g. 65" value={form.weight} onChange={change} required />
              </div>
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="primary-button full" disabled={loading}>
              {loading ? "Creating account..." : "Create account"} <span>→</span>
            </button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}

// src/components/auth/Signup.jsx
import React, { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/auth.css";
import logo from "../../assets/github-mark-white.svg";
import { signup } from "../../api/auth.api";

const Signup = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    if (error) setError("");
  };

  const validate = () => {
    const errs = {};
    if (!formData.username.trim())          errs.username = "Username is required";
    else if (formData.username.length < 3)  errs.username = "Username must be at least 3 characters";
    if (!formData.email.trim())             errs.email    = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = "Enter a valid email address";
    if (!formData.password)                 errs.password = "Password is required";
    else if (formData.password.length < 6)  errs.password = "Password must be at least 6 characters";
    return errs;
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await signup(formData);

      const payload = res.data.data || res.data;
      localStorage.setItem("token",    payload.token);
      localStorage.setItem("userId",   payload.userId);
      localStorage.setItem("username", formData.username);

      setCurrentUser(payload.userId);
      toast.success("Account created 🎉");
      navigate("/");
    } catch (err) {
      const msg = err?.response?.data?.message || "Signup failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src={logo} alt="GitHubX" className="auth-logo" />
          <h1>Create account</h1>
          <p>Join the GitHubX community</p>
        </div>

        {error && (
          <div className="error-summary">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="auth-form" noValidate>
          {/* Username */}
          <div className="input-wrapper">
            <label htmlFor="signup-username">Username</label>
            <input
              id="signup-username"
              type="text"
              name="username"
              className={`input-premium${fieldErrors.username ? " error" : ""}`}
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              autoFocus
            />
            {fieldErrors.username && (
              <span className="error-message">⚠ {fieldErrors.username}</span>
            )}
          </div>

          {/* Email */}
          <div className="input-wrapper">
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              type="email"
              name="email"
              className={`input-premium${fieldErrors.email ? " error" : ""}`}
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
            />
            {fieldErrors.email && (
              <span className="error-message">⚠ {fieldErrors.email}</span>
            )}
          </div>

          {/* Password */}
          <div className="input-wrapper">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              name="password"
              className={`input-premium${fieldErrors.password ? " error" : ""}`}
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {fieldErrors.password && (
              <span className="error-message">⚠ {fieldErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary-glow"
            style={{ width: "100%", padding: "13px" }}
            disabled={loading}
          >
            {loading ? "Creating account…" : "Create Account →"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?
          <Link to="/auth" className="auth-link">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default Signup;

// src/components/auth/Login.jsx
import React, { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/auth.css";
import logo from "../../assets/github-mark-white.svg";
import { login } from "../../api/auth.api";

const Login = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field error as user types
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError("");
  };

  const validate = () => {
    const errs = {};
    if (!formData.username.trim()) errs.username = "Username is required";
    if (!formData.password)        errs.password = "Password is required";
    return errs;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length) {
      setFieldErrors(errs);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const res = await login(formData);

      const payload = res.data.data || res.data;
      localStorage.setItem("token",    payload.token);
      localStorage.setItem("userId",   payload.userId);
      localStorage.setItem("username", formData.username);

      setCurrentUser(payload.userId);
      toast.success("Login successful 🚀");
      navigate("/");
    } catch (err) {
      const msg = err?.response?.data?.message || "Login failed";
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
          <h1>Sign in</h1>
          <p>to continue to GitHubX</p>
        </div>

        {error && (
          <div className="error-summary">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="auth-form" noValidate>
          {/* Username */}
          <div className="input-wrapper">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              name="username"
              className={`input-premium${fieldErrors.username ? " error" : ""}`}
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              autoFocus
            />
            {fieldErrors.username && (
              <span className="error-message">⚠ {fieldErrors.username}</span>
            )}
          </div>

          {/* Password */}
          <div className="input-wrapper">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              className={`input-premium${fieldErrors.password ? " error" : ""}`}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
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
            {loading ? "Signing in…" : "Sign In →"}
          </button>
        </form>

        <div className="auth-footer">
          New to GitHubX?
          <Link to="/signup" className="auth-link">Create an account</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    // Existing demo credentials preserved
    if (
      email.trim().toLowerCase() === "admin@hirehub.com" &&
      password === "Admin@123"
    ) {
      localStorage.setItem("hirehubAdminLoggedIn", "true");
      navigate("/admin");
      return;
    }

    setError("Invalid email or password. Please try again.");
    setIsSubmitting(false);
  };

  return (
    <main className="hh-admin-login">
      <div className="hh-login-background-shape hh-shape-one" />
      <div className="hh-login-background-shape hh-shape-two" />

      <header className="hh-login-topbar">
        <Link to="/" className="hh-login-brand">
          <span className="hh-brand-icon">H</span>
          <span>
            Hire<span className="hh-brand-highlight">Hub</span>
            <small>CAREER & RECRUITMENT PLATFORM</small>
          </span>
        </Link>

        <Link to="/" className="hh-back-home">
          <span aria-hidden="true">←</span> Back to website
        </Link>
      </header>

      <section className="hh-login-layout">
        <div className="hh-login-intro">
          <div className="hh-intro-badge">
            <span className="hh-status-dot" />
            ADMINISTRATION PORTAL
          </div>

          <h1>
            Manage talent.
            <br />
            <span>Build the future.</span>
          </h1>

          <p className="hh-intro-description">
            Welcome to your HireHub control center. Manage job listings,
            review applications, and keep your recruitment workflow moving.
          </p>

          <div className="hh-feature-list">
            <div className="hh-feature">
              <span className="hh-feature-icon">✓</span>
              <div>
                <strong>Application management</strong>
                <p>Review and manage candidate applications.</p>
              </div>
            </div>

            <div className="hh-feature">
              <span className="hh-feature-icon">✓</span>
              <div>
                <strong>Job listing control</strong>
                <p>Keep your recruitment listings organized.</p>
              </div>
            </div>

            <div className="hh-feature">
              <span className="hh-feature-icon">✓</span>
              <div>
                <strong>One central workspace</strong>
                <p>Manage your hiring workflow in one place.</p>
              </div>
            </div>
          </div>

          <div className="hh-intro-footer">
            <span className="hh-footer-line" />
            <span>SMARTER HIRING STARTS HERE</span>
          </div>
        </div>

        <div className="hh-login-card-wrapper">
          <form className="hh-login-card" onSubmit={handleLogin}>
            <div className="hh-login-card-heading">
              <div className="hh-login-avatar">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3L19 6V11.5C19 16 16 19 12 21C8 19 5 16 5 11.5V6L12 3Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 12L11 14L15 10"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <span className="hh-welcome-label">WELCOME BACK</span>
              <h2>Admin sign in</h2>
              <p>Enter your credentials to access your dashboard.</p>
            </div>

            <div className="hh-form-field">
              <label htmlFor="admin-email">Email address</label>

              <div className="hh-input-wrapper">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M4 7L12 13L20 7"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@hirehub.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="hh-form-field">
              <div className="hh-password-label-row">
                <label htmlFor="admin-password">Password</label>
                <span className="hh-password-hint">Admin access</span>
              </div>

              <div className="hh-input-wrapper">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="5"
                    y="10"
                    width="14"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7A4 4 0 0 1 16 7V10"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="15" r="1" fill="currentColor" />
                </svg>

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="hh-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M3 3L21 21M10.6 10.6A2 2 0 0 0 13.4 13.4M9.9 5.2A10.7 10.7 0 0 1 12 5C17 5 20.5 9.5 21 12C20.7 13.3 19.8 14.6 18.5 15.7M6.2 6.2C4.4 7.5 3.4 9.5 3 12C3.4 14.5 7 19 12 19C13.2 19 14.3 18.7 15.3 18.2"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M2.5 12S6 5 12 5S21.5 12 21.5 12S18 19 12 19S2.5 12 2.5 12Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="hh-login-error" role="alert">
                <span className="hh-error-icon">!</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="hh-login-submit"
              disabled={isSubmitting}
            >
              <span>
                {isSubmitting ? "Signing in..." : "Sign in to dashboard"}
              </span>
              <span className="hh-submit-arrow" aria-hidden="true">
                →
              </span>
            </button>

            <div className="hh-login-divider">
              <span />
              <p>SECURE ADMIN ACCESS</p>
              <span />
            </div>

            <p className="hh-login-support">
              Having trouble accessing your account?{" "}
              <Link to="/">Return to homepage</Link>
            </p>
          </form>

          <p className="hh-login-copyright">
            © {new Date().getFullYear()} HireHub. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}

export default AdminLogin;

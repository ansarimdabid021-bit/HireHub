
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../Auth.css";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(
        `https://hirehub-backend-3-dm2k.onrender.com/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMessage(
          data.message || "Login failed. Please check your details."
        );
        return;
      }

      if (!data.token || !data.user) {
        setMessage("Invalid server response. Please try again.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setMessage("Login successful! Redirecting...");

      setTimeout(() => navigate("/"), 700);
    } catch (error) {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">

        {/* Left Branding Panel */}
        <section className="auth-hero">
          <Link to="/" className="auth-brand">
            <span className="auth-brand-icon">H</span>
            <span>HireHub</span>
          </Link>

          <div className="auth-hero-content">
            <span className="auth-eyebrow">
              YOUR NEXT CHAPTER STARTS HERE
            </span>

            <h1>
              Your dream job
              <br />
              is <span>closer</span> than
              <br />
              you think.
            </h1>

            <p>
              Discover opportunities, connect with employers,
              and take the next step in your career with HireHub.
            </p>

            <div className="auth-feature-list">
              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Explore opportunities that match your skills
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Manage your job applications in one place
              </div>

              <div className="auth-feature">
                <span className="auth-feature-check">✓</span>
                Move forward with confidence
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            <span className="auth-footer-dot" />
            Your career journey, all in one place.
          </div>
        </section>

        {/* Right Login Panel */}
        <section className="auth-content">
          <div className="auth-mobile-brand">
            <Link to="/" className="auth-brand">
              <span className="auth-brand-icon">H</span>
              <span>HireHub</span>
            </Link>
          </div>

          <div className="auth-form-wrapper">
            <div className="auth-form-heading">
              <span className="auth-step-label">WELCOME BACK</span>
              <h2>Sign in to HireHub</h2>
              <p>
                Welcome back! Please enter your details to continue.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="login-email">Email address</label>
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="login-password">Password</label>
                </div>

                <div className="auth-password-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in to your account"}
                {!loading && <span aria-hidden="true">→</span>}
              </button>

              {message && (
                <p
                  className="auth-message"
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </p>
              )}
            </form>

            <div className="auth-switch">
              Don't have an account?
              <Link to="/signup"> Create an account</Link>
            </div>

            <p className="auth-terms">
              By continuing, you agree to HireHub's terms and policies.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}

export default Login;
